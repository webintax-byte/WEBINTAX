import { NextRequest } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { getStorageProvider } from "@/lib/storage/cloudflare-r2-provider";
import { buildDocumentStoragePath, buildTrashStoragePath } from "@/lib/storage/document-paths";
import { FileSecurityValidator } from "@/lib/security/file-validator";
import { checkStorageQuota } from "@/lib/storage/storage-service";
import { recordDocumentAudit } from "./document-audit.service";
import {
  DocumentCategory,
  DocumentStatus,
  SecureDocument,
  StorageUploadRequest,
  StorageUploadResponse,
} from "@/types/documents";

export class DocumentStorageService {
  private storage = getStorageProvider();

  /**
   * Generates a pre-signed PUT upload URL for direct-to-R2 upload with strict validation.
   */
  public async createUploadTicket(
    params: StorageUploadRequest,
    _requester?: { userId?: string; userEmail?: string },
    _req?: NextRequest
  ): Promise<StorageUploadResponse> {
    const { fileName, fileSizeBytes, mimeType, category, clientId, serviceRequestId } = params;

    // 1. File Security Validation (Executable check, MIME check, extension check, 50MB ceiling)
    const fileCheck = FileSecurityValidator.validateUpload({
      fileName,
      mimeType,
      fileSizeBytes: Number(fileSizeBytes || 0),
    });

    if (!fileCheck.valid) {
      throw new Error(fileCheck.error || "File failed security validation.");
    }

    // 2. Practice Storage Quota Check
    const quota = await checkStorageQuota(Number(fileSizeBytes || 0));
    if (!quota.allowed) {
      throw new Error("Practice document storage quota reached.");
    }

    // 3. Construct Canonical Storage Key:
    // clients/{clientId}/services/{serviceRequestId}/{category}/{filename}
    const sanitizedFileName = fileCheck.sanitizedFileName || fileName;
    const storageKey = buildDocumentStoragePath({
      clientId,
      serviceRequestId,
      category,
      filename: `${Date.now()}-${sanitizedFileName}`,
    });

    // 4. Generate Pre-signed PUT URL (15 minutes expiry)
    const expiresInSeconds = 900;
    const uploadUrl = await this.storage.getSignedUrl(storageKey, "PUT", expiresInSeconds, {
      contentType: mimeType,
    });

    return {
      uploadUrl,
      storageKey,
      expiresInSeconds,
      category,
      fileName: sanitizedFileName,
      serviceRequestId,
    };
  }

  /**
   * Registers document and storage metadata in Supabase after successful upload.
   */
  public async registerDocument(params: {
    clientId: string;
    serviceRequestId?: string;
    title: string;
    category: DocumentCategory;
    storageKey: string;
    fileName: string;
    fileSizeBytes: number;
    mimeType: string;
    requester?: { userId?: string; userEmail?: string };
    req?: NextRequest;
  }): Promise<SecureDocument> {
    const supabase = getAdminSupabaseClient();
    const {
      clientId,
      serviceRequestId,
      title,
      category,
      storageKey,
      fileName,
      fileSizeBytes,
      mimeType,
      requester,
      req,
    } = params;

    // 1. Insert into public.documents
    const { data: doc, error: docError } = await supabase
      .from("documents")
      .insert({
        client_id: clientId,
        service_request_id: serviceRequestId || null,
        title,
        category,
        status: "UPLOADED",
        is_archived: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (docError || !doc) {
      throw new Error(docError?.message || "Failed to create document record.");
    }

    // 2. Insert into public.storage_files
    const { error: storageError } = await supabase.from("storage_files").insert({
      document_id: doc.id,
      storage_provider: "cloudflare_r2",
      bucket_name: process.env.R2_BUCKET_NAME || "webintax-documents-vault",
      storage_key: storageKey,
      file_name: fileName,
      file_size_bytes: fileSizeBytes,
      mime_type: mimeType,
      uploaded_by_id: requester?.userId || null,
      created_at: new Date().toISOString(),
    });

    if (storageError) {
      console.warn("[DocumentStorageService] storage_files record note:", storageError.message);
    }

    // 3. Record Audit Log: UPLOAD
    await recordDocumentAudit({
      documentId: doc.id,
      action: "UPLOAD",
      userId: requester?.userId,
      userEmail: requester?.userEmail,
      details: {
        title,
        category,
        storageKey,
        fileName,
        fileSizeBytes,
        mimeType,
      },
      req,
    });

    return {
      id: doc.id,
      clientId: doc.client_id,
      serviceRequestId: doc.service_request_id,
      title: doc.title,
      category: doc.category as DocumentCategory,
      status: doc.status as DocumentStatus,
      isArchived: doc.is_archived,
      createdAt: doc.created_at,
      updatedAt: doc.updated_at,
      storageKey,
      fileName,
      fileSizeBytes,
      mimeType,
    };
  }

  /**
   * Generates a 5-minute pre-signed download URL with attachment content-disposition.
   */
  public async getDownloadTicket(
    documentId: string,
    caller: { clientId?: string; role: string; email?: string; userId?: string },
    req?: NextRequest
  ): Promise<{ downloadUrl: string; fileName: string; expiresInSeconds: number }> {
    const supabase = getAdminSupabaseClient();

    const { data: doc, error } = await supabase
      .from("documents")
      .select("id, client_id, title, category, status, is_archived, storage_files(storage_key, file_name)")
      .eq("id", documentId)
      .maybeSingle();

    if (error || !doc) {
      throw new Error("Document not found.");
    }

    // Authorization check
    const isStaff = ["SUPER_ADMIN", "ADMIN", "MANAGER", "STAFF"].includes(caller.role);
    if (!isStaff && caller.clientId && doc.client_id !== caller.clientId) {
      throw new Error("Forbidden: Access denied to document of another client.");
    }

    const storageFiles = (doc as any).storage_files;
    const storageKey =
      (Array.isArray(storageFiles) ? storageFiles[0]?.storage_key : storageFiles?.storage_key) ||
      buildDocumentStoragePath({
        clientId: doc.client_id,
        category: doc.category,
        filename: `${doc.id}.pdf`,
      });
    const fileName =
      (Array.isArray(storageFiles) ? storageFiles[0]?.file_name : storageFiles?.file_name) || doc.title;

    // Pre-signed GET URL for 5 minutes (300 seconds)
    const expiresInSeconds = 300;
    const downloadUrl = await this.storage.getSignedUrl(storageKey, "GET", expiresInSeconds, {
      disposition: "attachment",
      downloadFileName: fileName,
    });

    // Record Audit: DOWNLOAD
    await recordDocumentAudit({
      documentId,
      action: "DOWNLOAD",
      userId: caller.userId,
      userEmail: caller.email,
      details: {
        title: doc.title,
        storageKey,
        fileName,
      },
      req,
    });

    return {
      downloadUrl,
      fileName,
      expiresInSeconds,
    };
  }

  /**
   * Generates a 5-minute pre-signed preview URL with inline content-disposition.
   */
  public async getPreviewTicket(
    documentId: string,
    caller: { clientId?: string; role: string; email?: string; userId?: string },
    req?: NextRequest
  ): Promise<{ previewUrl: string; fileName: string; mimeType: string; expiresInSeconds: number }> {
    const supabase = getAdminSupabaseClient();

    const { data: doc, error } = await supabase
      .from("documents")
      .select("id, client_id, title, category, status, is_archived, storage_files(storage_key, file_name, mime_type)")
      .eq("id", documentId)
      .maybeSingle();

    if (error || !doc) {
      throw new Error("Document not found.");
    }

    // Authorization check
    const isStaff = ["SUPER_ADMIN", "ADMIN", "MANAGER", "STAFF"].includes(caller.role);
    if (!isStaff && caller.clientId && doc.client_id !== caller.clientId) {
      throw new Error("Forbidden: Access denied to document of another client.");
    }

    const storageFiles = (doc as any).storage_files;
    const storageKey =
      (Array.isArray(storageFiles) ? storageFiles[0]?.storage_key : storageFiles?.storage_key) ||
      buildDocumentStoragePath({
        clientId: doc.client_id,
        category: doc.category,
        filename: `${doc.id}.pdf`,
      });
    const fileName =
      (Array.isArray(storageFiles) ? storageFiles[0]?.file_name : storageFiles?.file_name) || doc.title;
    const mimeType =
      (Array.isArray(storageFiles) ? storageFiles[0]?.mime_type : storageFiles?.mime_type) || "application/pdf";

    // Pre-signed GET URL for 5 minutes (300 seconds) inline preview
    const expiresInSeconds = 300;
    const previewUrl = await this.storage.getSignedUrl(storageKey, "GET", expiresInSeconds, {
      disposition: "inline",
      contentType: mimeType,
    });

    // Record Audit: VIEW
    await recordDocumentAudit({
      documentId,
      action: "VIEW",
      userId: caller.userId,
      userEmail: caller.email,
      details: {
        title: doc.title,
        storageKey,
        mimeType,
      },
      req,
    });

    return {
      previewUrl,
      fileName,
      mimeType,
      expiresInSeconds,
    };
  }

  /**
   * Moves document to Trash with 30-day retention.
   */
  public async moveToTrash(
    documentId: string,
    caller: { clientId?: string; role: string; email?: string; userId?: string },
    req?: NextRequest
  ): Promise<void> {
    const supabase = getAdminSupabaseClient();

    const { data: doc, error } = await supabase
      .from("documents")
      .select("id, client_id, service_request_id, title, category, storage_files(id, storage_key, file_name)")
      .eq("id", documentId)
      .maybeSingle();

    if (error || !doc) {
      throw new Error("Document not found.");
    }

    // Authorization check
    const isStaff = ["SUPER_ADMIN", "ADMIN", "MANAGER"].includes(caller.role);
    if (!isStaff && caller.clientId && doc.client_id !== caller.clientId) {
      throw new Error("Forbidden: Cannot delete document of another client.");
    }

    const now = new Date();
    const retentionDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days retention

    // 1. Mark as trashed in documents table
    await supabase
      .from("documents")
      .update({
        is_archived: true,
        deleted_at: now.toISOString(),
        trash_expires_at: retentionDate.toISOString(),
        updated_at: now.toISOString(),
      })
      .eq("id", documentId);

    // 2. Move file in R2 to trash prefix
    const storageFiles = (doc as any).storage_files;
    const currentKey = Array.isArray(storageFiles) ? storageFiles[0]?.storage_key : storageFiles?.storage_key;
    const storageFileId = Array.isArray(storageFiles) ? storageFiles[0]?.id : storageFiles?.id;

    if (currentKey) {
      try {
        const trashKey = buildTrashStoragePath({
          clientId: doc.client_id,
          serviceRequestId: doc.service_request_id,
          category: doc.category,
          filename: currentKey.split("/").pop() || "document.pdf",
          timestamp: now.getTime(),
        });

        await this.storage.moveFile(currentKey, trashKey);

        if (storageFileId) {
          await supabase
            .from("storage_files")
            .update({ storage_key: trashKey })
            .eq("id", storageFileId);
        }
      } catch (r2Err) {
        console.warn("[DocumentStorageService] R2 trash move notice:", r2Err);
      }
    }

    // 3. Record Audit: DELETE
    await recordDocumentAudit({
      documentId,
      action: "DELETE",
      userId: caller.userId,
      userEmail: caller.email,
      details: {
        title: doc.title,
        deletedAt: now.toISOString(),
        trashExpiresAt: retentionDate.toISOString(),
        retentionDays: 30,
      },
      req,
    });
  }

  /**
   * Restores a document from Trash back to active vault.
   */
  public async restoreFromTrash(
    documentId: string,
    caller: { clientId?: string; role: string; email?: string; userId?: string },
    req?: NextRequest
  ): Promise<void> {
    const supabase = getAdminSupabaseClient();

    const { data: doc, error } = await supabase
      .from("documents")
      .select("id, client_id, service_request_id, title, category, is_archived, storage_files(id, storage_key, file_name)")
      .eq("id", documentId)
      .maybeSingle();

    if (error || !doc) {
      throw new Error("Document not found.");
    }

    if (!doc.is_archived) {
      return; // Already active
    }

    const now = new Date();

    // 1. Unmark archive in documents table
    await supabase
      .from("documents")
      .update({
        is_archived: false,
        deleted_at: null,
        trash_expires_at: null,
        updated_at: now.toISOString(),
      })
      .eq("id", documentId);

    // 2. Move file back from trash prefix in R2
    const storageFiles = (doc as any).storage_files;
    const currentKey = Array.isArray(storageFiles) ? storageFiles[0]?.storage_key : storageFiles?.storage_key;
    const storageFileId = Array.isArray(storageFiles) ? storageFiles[0]?.id : storageFiles?.id;

    if (currentKey && currentKey.startsWith("trash/")) {
      try {
        const activeKey = currentKey.replace(/^trash\//, "");
        await this.storage.moveFile(currentKey, activeKey);

        if (storageFileId) {
          await supabase
            .from("storage_files")
            .update({ storage_key: activeKey })
            .eq("id", storageFileId);
        }
      } catch (r2Err) {
        console.warn("[DocumentStorageService] R2 restore move notice:", r2Err);
      }
    }

    // 3. Record Audit: RESTORE
    await recordDocumentAudit({
      documentId,
      action: "RESTORE",
      userId: caller.userId,
      userEmail: caller.email,
      details: {
        title: doc.title,
        restoredAt: now.toISOString(),
      },
      req,
    });
  }

  /**
   * Renames a document title & underlying filename.
   */
  public async renameDocument(
    documentId: string,
    newTitle: string,
    caller: { clientId?: string; role: string; email?: string; userId?: string },
    req?: NextRequest
  ): Promise<void> {
    const supabase = getAdminSupabaseClient();

    const { data: doc, error } = await supabase
      .from("documents")
      .select("id, client_id, title, storage_files(id, file_name)")
      .eq("id", documentId)
      .maybeSingle();

    if (error || !doc) {
      throw new Error("Document not found.");
    }

    const oldTitle = doc.title;

    await supabase
      .from("documents")
      .update({
        title: newTitle,
        updated_at: new Date().toISOString(),
      })
      .eq("id", documentId);

    // Record Audit: RENAME
    await recordDocumentAudit({
      documentId,
      action: "RENAME",
      userId: caller.userId,
      userEmail: caller.email,
      details: {
        oldTitle,
        newTitle,
      },
      req,
    });
  }

  /**
   * Changes the category of a document and moves its R2 storage path.
   */
  public async changeCategory(
    documentId: string,
    newCategory: DocumentCategory,
    caller: { clientId?: string; role: string; email?: string; userId?: string },
    req?: NextRequest
  ): Promise<void> {
    const supabase = getAdminSupabaseClient();

    const { data: doc, error } = await supabase
      .from("documents")
      .select("id, client_id, service_request_id, title, category, storage_files(id, storage_key, file_name)")
      .eq("id", documentId)
      .maybeSingle();

    if (error || !doc) {
      throw new Error("Document not found.");
    }

    const oldCategory = doc.category;
    const now = new Date();

    // 1. Update documents table
    await supabase
      .from("documents")
      .update({
        category: newCategory,
        original_category: oldCategory,
        updated_at: now.toISOString(),
      })
      .eq("id", documentId);

    // 2. Move file in R2 to new category path
    const storageFiles = (doc as any).storage_files;
    const currentKey = Array.isArray(storageFiles) ? storageFiles[0]?.storage_key : storageFiles?.storage_key;
    const storageFileId = Array.isArray(storageFiles) ? storageFiles[0]?.id : storageFiles?.id;

    if (currentKey && !currentKey.startsWith("trash/")) {
      const fileName = currentKey.split("/").pop() || "document.pdf";
      const newKey = buildDocumentStoragePath({
        clientId: doc.client_id,
        serviceRequestId: doc.service_request_id,
        category: newCategory,
        filename: fileName,
      });

      if (currentKey !== newKey) {
        try {
          await this.storage.moveFile(currentKey, newKey);
          if (storageFileId) {
            await supabase
              .from("storage_files")
              .update({ storage_key: newKey })
              .eq("id", storageFileId);
          }
        } catch (r2Err) {
          console.warn("[DocumentStorageService] R2 category move notice:", r2Err);
        }
      }
    }

    // 3. Record Audit: CATEGORY_CHANGED
    await recordDocumentAudit({
      documentId,
      action: "CATEGORY_CHANGED",
      userId: caller.userId,
      userEmail: caller.email,
      details: {
        oldCategory,
        newCategory,
      },
      req,
    });
  }

  /**
   * Updates document review status:
   * UPLOADED, UNDER_REVIEW, APPROVED, REJECTED, NEEDS_CORRECTION.
   */
  public async updateDocumentStatus(
    documentId: string,
    status: DocumentStatus,
    rejectionReason?: string,
    reviewer?: { userId?: string; email?: string; role?: string },
    req?: NextRequest
  ): Promise<SecureDocument> {
    const supabase = getAdminSupabaseClient();
    const now = new Date();

    const updates: any = {
      status,
      updated_at: now.toISOString(),
    };

    if (status === "APPROVED") {
      updates.verified_at = now.toISOString();
      updates.verified_by_id = reviewer?.userId || null;
      updates.rejection_reason = null;
    } else if (status === "REJECTED" || status === "NEEDS_CORRECTION") {
      updates.rejection_reason = rejectionReason || "Correction required by reviewing specialist.";
    }

    const { data: updatedDoc, error } = await supabase
      .from("documents")
      .update(updates)
      .eq("id", documentId)
      .select("*, storage_files(storage_key, file_name, file_size_bytes, mime_type)")
      .single();

    if (error || !updatedDoc) {
      throw new Error(error?.message || "Failed to update document status.");
    }

    // Record Audit
    await recordDocumentAudit({
      documentId,
      action: "VIEW",
      userId: reviewer?.userId,
      userEmail: reviewer?.email,
      details: {
        statusTransition: status,
        rejectionReason: updates.rejection_reason,
      },
      req,
    });

    const storageFiles = (updatedDoc as any).storage_files;

    return {
      id: updatedDoc.id,
      clientId: updatedDoc.client_id,
      serviceRequestId: updatedDoc.service_request_id,
      title: updatedDoc.title,
      category: updatedDoc.category as DocumentCategory,
      status: updatedDoc.status as DocumentStatus,
      rejectionReason: updatedDoc.rejection_reason,
      verifiedById: updatedDoc.verified_by_id,
      verifiedAt: updatedDoc.verified_at,
      isArchived: updatedDoc.is_archived,
      createdAt: updatedDoc.created_at,
      updatedAt: updatedDoc.updated_at,
      storageKey: Array.isArray(storageFiles) ? storageFiles[0]?.storage_key : storageFiles?.storage_key,
      fileName: Array.isArray(storageFiles) ? storageFiles[0]?.file_name : storageFiles?.file_name,
      fileSizeBytes: Array.isArray(storageFiles) ? storageFiles[0]?.file_size_bytes : storageFiles?.file_size_bytes,
      mimeType: Array.isArray(storageFiles) ? storageFiles[0]?.mime_type : storageFiles?.mime_type,
    };
  }

  /**
   * Lists documents with optional filters.
   */
  public async listDocuments(params: {
    clientId?: string;
    category?: string;
    status?: string;
    serviceRequestId?: string;
    isTrash?: boolean;
    search?: string;
  }): Promise<SecureDocument[]> {
    const supabase = getAdminSupabaseClient();
    let query = supabase
      .from("documents")
      .select("*, client:clients(legal_name), storage_files(storage_key, file_name, file_size_bytes, mime_type)")
      .order("created_at", { ascending: false });

    if (params.isTrash) {
      query = query.eq("is_archived", true);
    } else {
      query = query.eq("is_archived", false);
    }

    if (params.clientId) {
      query = query.eq("client_id", params.clientId);
    }

    if (params.category && params.category !== "ALL") {
      query = query.eq("category", params.category);
    }

    if (params.status && params.status !== "ALL") {
      query = query.eq("status", params.status);
    }

    if (params.serviceRequestId) {
      query = query.eq("service_request_id", params.serviceRequestId);
    }

    const { data: docs, error } = await query;
    if (error) {
      throw new Error(error.message);
    }

    let results: SecureDocument[] = (docs || []).map((d: any) => {
      const storageFiles = d.storage_files;
      return {
        id: d.id,
        clientId: d.client_id,
        serviceRequestId: d.service_request_id,
        title: d.title,
        category: d.category as DocumentCategory,
        status: d.status as DocumentStatus,
        rejectionReason: d.rejection_reason,
        verifiedById: d.verified_by_id,
        verifiedAt: d.verified_at,
        isArchived: d.is_archived,
        deletedAt: d.deleted_at,
        trashExpiresAt: d.trash_expires_at,
        createdAt: d.created_at,
        updatedAt: d.updated_at,
        storageKey: Array.isArray(storageFiles) ? storageFiles[0]?.storage_key : storageFiles?.storage_key,
        fileName: Array.isArray(storageFiles) ? storageFiles[0]?.file_name : storageFiles?.file_name,
        fileSizeBytes: Array.isArray(storageFiles) ? storageFiles[0]?.file_size_bytes : storageFiles?.file_size_bytes,
        mimeType: Array.isArray(storageFiles) ? storageFiles[0]?.mime_type : storageFiles?.mime_type,
      };
    });

    if (params.search) {
      const s = params.search.toLowerCase();
      results = results.filter(
        (r) =>
          r.title.toLowerCase().includes(s) ||
          r.category.toLowerCase().includes(s) ||
          (r.fileName && r.fileName.toLowerCase().includes(s))
      );
    }

    return results;
  }
}

export const documentStorageService = new DocumentStorageService();
