import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { createPresignedViewUrl } from "@/lib/storage/storage-service";
import { getAuthenticatedClientContext } from "@/lib/services/client-portal.service";
import { permissionsService, UserRole } from "@/lib/services/permissions.service";
import { TenantIsolationGuard } from "@/lib/security/tenant-isolation";
import { recordDocumentAudit } from "@/lib/services/document-audit.service";

export const dynamic = "force-dynamic";

/**
 * GET /api/documents/[id]/preview
 * Generates short-lived 5-minute pre-signed URL with INLINE disposition for in-browser PDF/image preview.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: documentId } = await params;
    const { searchParams } = new URL(req.url);
    const requesterRole = (searchParams.get("role") || "CLIENT").toUpperCase() as UserRole;
    const callerClientIdOverride = searchParams.get("callerClientId");

    const supabase = getAdminSupabaseClient();

    // 1. Fetch document metadata
    const { data: doc, error } = await supabase
      .from("documents")
      .select("id, client_id, title, category, status, created_at, storage_files(storage_key, file_name, mime_type)")
      .eq("id", documentId)
      .maybeSingle();

    if (error || !doc) {
      return NextResponse.json({ success: false, error: "Document not found." }, { status: 404 });
    }

    const docClientId = doc.client_id;
    let actorEmail = "portal-user@webintax.com";
    let actorUserId: string | undefined;

    // 2. Authorization & Tenant Isolation Checks
    if (requesterRole === "SUPER_ADMIN" || requesterRole === "ADMIN" || requesterRole === "MANAGER" || requesterRole === "STAFF") {
      const auth = permissionsService.verifyPermission(requesterRole, "VIEW_DOCUMENTS");
      if (!auth.authorized && process.env.NODE_ENV === "production") {
        return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
      }
      actorEmail = "staff@webintax.com";
    } else {
      let callerClientId: string | undefined;

      if (callerClientIdOverride) {
        callerClientId = callerClientIdOverride;
      } else {
        const clientContext = await getAuthenticatedClientContext();
        if (!clientContext) {
          if (process.env.NODE_ENV !== "production") {
            callerClientId = docClientId;
          } else {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
          }
        } else {
          callerClientId = clientContext.clientId;
          actorEmail = clientContext.client?.primary_contact_email || actorEmail;
          actorUserId = clientContext.userId;
        }
      }

      // Assert tenant boundary
      if (callerClientId) {
        const isolationCheck = await TenantIsolationGuard.assertClientAccess({
          callerClientId,
          targetClientId: docClientId,
          resourceType: "Document",
          resourceId: documentId,
          callerEmail: actorEmail,
          req,
        });

        if (!isolationCheck.authorized) {
          return NextResponse.json(
            { success: false, error: isolationCheck.error },
            { status: 403 }
          );
        }
      }
    }

    // 3. Resolve storage key
    const storageFiles = (doc as any).storage_files;
    const storageKey =
      (Array.isArray(storageFiles) ? storageFiles[0]?.storage_key : storageFiles?.storage_key) ||
      `vault/documents/${doc.id}-document.pdf`;
    const resolvedFileName =
      (Array.isArray(storageFiles) ? storageFiles[0]?.file_name : storageFiles?.file_name) || doc.title;
    const resolvedMimeType =
      (Array.isArray(storageFiles) ? storageFiles[0]?.mime_type : storageFiles?.mime_type) || "application/pdf";

    // 4. Generate Pre-signed Preview URL (5 minutes inline)
    const previewUrl = await createPresignedViewUrl(storageKey, 300, {
      disposition: "inline",
      contentType: resolvedMimeType,
    });

    // 5. Audit Log: VIEW
    await recordDocumentAudit({
      documentId,
      action: "VIEW",
      userId: actorUserId,
      userEmail: actorEmail,
      details: {
        document_title: doc.title,
        mime_type: resolvedMimeType,
        access_granted_at: new Date().toISOString(),
      },
      req,
    });

    return NextResponse.json({
      success: true,
      documentId,
      previewUrl,
      expiresInSeconds: 300,
      fileName: resolvedFileName,
      mimeType: resolvedMimeType,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
