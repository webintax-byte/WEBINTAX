import { NextRequest, NextResponse } from "next/server";
import { documentStorageService } from "@/lib/services/document-storage.service";
import { getCurrentUserProfile } from "@/lib/auth/auth-service";
import { permissionsService, UserRole } from "@/lib/services/permissions.service";
import { DocumentCategory, DocumentStatus } from "@/types/documents";

export const dynamic = "force-dynamic";

/**
 * GET /api/documents
 * List documents with filtering by category, status, serviceRequestId, clientId, or trash.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") || undefined;
    const status = searchParams.get("status") || undefined;
    const serviceRequestId = searchParams.get("serviceRequestId") || undefined;
    const search = searchParams.get("search") || undefined;
    const isTrash = searchParams.get("trash") === "true" || searchParams.get("archived") === "true";
    const clientIdParam = searchParams.get("clientId") || undefined;

    // Check user context
    const userProfile = await getCurrentUserProfile();
    const effectiveRole = userProfile?.role || (process.env.NODE_ENV !== "production" ? "SUPER_ADMIN" : null);

    let effectiveClientId = clientIdParam;
    if (effectiveRole === "CLIENT") {
      effectiveClientId = userProfile?.id;
    }

    const docs = await documentStorageService.listDocuments({
      clientId: effectiveClientId,
      category,
      status,
      serviceRequestId,
      isTrash,
      search,
    });

    return NextResponse.json({ success: true, documents: docs });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to retrieve documents.";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

/**
 * POST /api/documents
 * Registers a document after successful direct-to-R2 upload.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      title,
      category,
      fileName,
      fileSizeBytes,
      mimeType,
      storageKey,
      clientId,
      serviceRequestId,
    } = body;

    if (!title || !category || !fileName) {
      return NextResponse.json(
        { success: false, error: "Title, category, and file name are required." },
        { status: 400 }
      );
    }

    const userProfile = await getCurrentUserProfile();
    const effectiveClientId =
      userProfile?.role === "CLIENT"
        ? userProfile.id
        : clientId || "11111111-1111-1111-1111-111111111111";

    const resolvedKey =
      storageKey ||
      `clients/${effectiveClientId}/services/${serviceRequestId || "general"}/${category}/${Date.now()}-${fileName.replace(/[^a-zA-Z0-9.-]/g, "_")}`;

    const doc = await documentStorageService.registerDocument({
      clientId: effectiveClientId,
      serviceRequestId,
      title,
      category: category as DocumentCategory,
      storageKey: resolvedKey,
      fileName,
      fileSizeBytes: Number(fileSizeBytes || 102400),
      mimeType: mimeType || "application/pdf",
      requester: {
        userId: userProfile?.id,
        userEmail: userProfile?.email,
      },
      req,
    });

    return NextResponse.json({
      success: true,
      document: doc,
      storageKey: resolvedKey,
      message: "Document registered in secure Cloudflare R2 vault.",
    }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to register document.";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

/**
 * PATCH /api/documents
 * Updates document status, restores from trash, renames, or changes category.
 */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      id,
      status,
      rejectionReason,
      newTitle,
      newCategory,
      restore,
      requesterRole = "ADMIN",
    } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Document ID is required." }, { status: 400 });
    }

    const userProfile = await getCurrentUserProfile();
    const effectiveRole = userProfile?.role || (process.env.NODE_ENV !== "production" ? (requesterRole as UserRole) : "CLIENT");

    const caller = {
      clientId: userProfile?.role === "CLIENT" ? userProfile.id : undefined,
      role: effectiveRole,
      email: userProfile?.email || "staff@webintax.com",
      userId: userProfile?.id,
    };

    // 1. Handle Restore from Trash
    if (restore === true) {
      await documentStorageService.restoreFromTrash(id, caller, req);
      return NextResponse.json({
        success: true,
        message: "Document restored from Trash.",
        document: { id, is_archived: false },
      });
    }

    // 2. Handle Rename
    if (newTitle) {
      await documentStorageService.renameDocument(id, newTitle, caller, req);
    }

    // 3. Handle Category Change
    if (newCategory) {
      await documentStorageService.changeCategory(id, newCategory as DocumentCategory, caller, req);
    }

    // 4. Handle Status Transition (UPLOADED, UNDER_REVIEW, APPROVED, REJECTED, NEEDS_CORRECTION)
    let updatedDoc = null;
    if (status) {
      const auth = permissionsService.verifyPermission(effectiveRole, "VIEW_DOCUMENTS");
      if (!auth.authorized && process.env.NODE_ENV === "production") {
        return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
      }

      // Map legacy status strings if any
      const statusMap: Record<string, DocumentStatus> = {
        VERIFIED: "APPROVED",
        CORRECTION_REQUIRED: "NEEDS_CORRECTION",
      };
      const canonicalStatus = statusMap[status] || (status as DocumentStatus);

      updatedDoc = await documentStorageService.updateDocumentStatus(
        id,
        canonicalStatus,
        rejectionReason,
        caller,
        req
      );
    }

    return NextResponse.json({
      success: true,
      message: "Document updated successfully.",
      document: updatedDoc,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update document.";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

/**
 * DELETE /api/documents
 * Soft-deletes document to Trash with 30-day retention.
 */
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const requesterRole = (searchParams.get("role") || "ADMIN") as UserRole;

    if (!id) {
      return NextResponse.json({ success: false, error: "Document ID is required." }, { status: 400 });
    }

    const userProfile = await getCurrentUserProfile();
    const effectiveRole = userProfile?.role || (process.env.NODE_ENV !== "production" ? requesterRole : "CLIENT");

    const caller = {
      clientId: userProfile?.role === "CLIENT" ? userProfile.id : undefined,
      role: effectiveRole,
      email: userProfile?.email || "staff@webintax.com",
      userId: userProfile?.id,
    };

    await documentStorageService.moveToTrash(id, caller, req);

    return NextResponse.json({
      success: true,
      message: "Document moved to Trash with 30-day retention.",
      document: { id, is_archived: true },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to delete document.";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
