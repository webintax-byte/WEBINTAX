import { NextRequest, NextResponse } from "next/server";
import { createPresignedUploadUrl } from "@/lib/storage/storage-service";
import { StorageUploadRequest } from "@/types/documents";
import { FileSecurityValidator } from "@/lib/security/file-validator";
import { getAuthenticatedClientContext } from "@/lib/services/client-portal.service";
import { permissionsService } from "@/lib/services/permissions.service";
import { auditService } from "@/lib/services/audit.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      fileName,
      fileSizeBytes,
      mimeType,
      category = "miscellaneous",
      requesterRole = "CLIENT",
      targetClientId,
    } = body;

    // 1. File Security Validation (Executable check, MIME check, extension check, size check)
    const fileCheck = FileSecurityValidator.validateUpload({
      fileName,
      mimeType,
      fileSizeBytes: Number(fileSizeBytes || 0),
    });

    if (!fileCheck.valid) {
      return NextResponse.json(
        { success: false, error: fileCheck.error },
        { status: 400 }
      );
    }

    // 2. Tenant Context & Authorization
    let effectiveClientId: string;

    if (requesterRole === "SUPER_ADMIN" || requesterRole === "ADMIN") {
      const auth = permissionsService.verifyPermission(requesterRole, "UPLOAD_DOCUMENTS");
      if (!auth.authorized) {
        return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
      }
      effectiveClientId = targetClientId || "practice-admin-vault";
    } else {
      // Client role: strictly bind to authenticated client context
      const clientContext = await getAuthenticatedClientContext();
      if (!clientContext) {
        return NextResponse.json(
          { success: false, error: "Unauthorized: Client session required." },
          { status: 401 }
        );
      }
      effectiveClientId = clientContext.clientId;
    }

    const uploadRequest: StorageUploadRequest = {
      fileName: fileCheck.sanitizedFileName || fileName,
      fileSizeBytes: Number(fileSizeBytes),
      mimeType,
      category,
      clientId: effectiveClientId,
    };

    const presignedData = await createPresignedUploadUrl(uploadRequest);

    // 3. Record Audit Log for Security
    await auditService.logEvent({
      action: "DOCUMENT_UPLOADED",
      entityName: "documents",
      entityId: presignedData.storageKey,
      userEmail: body.userEmail || "portal-client@webintax.com",
      newValues: {
        file_name: fileCheck.sanitizedFileName,
        file_size_bytes: fileSizeBytes,
        mime_type: mimeType,
        client_id: effectiveClientId,
        category,
      },
      req,
    });

    return NextResponse.json({
      success: true,
      ...presignedData,
      sanitizedFileName: fileCheck.sanitizedFileName,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to generate R2 pre-signed URL";
    console.error("[API Upload-URL] Error:", err);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
