import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { createPresignedViewUrl } from "@/lib/storage/storage-service";
import { getAuthenticatedClientContext } from "@/lib/services/client-portal.service";
import { getCurrentUserProfile } from "@/lib/auth/auth-service";
import { permissionsService } from "@/lib/services/permissions.service";
import { TenantIsolationGuard } from "@/lib/security/tenant-isolation";
import { auditService } from "@/lib/services/audit.service";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: documentId } = await params;
    const profile = await getCurrentUserProfile();
    if (!profile || !profile.isActive) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    const requesterRole = profile.role;

    const supabase = getAdminSupabaseClient();

    // 1. Fetch document metadata from database
    const { data: doc, error } = await supabase
      .from("documents")
      .select("id, client_id, title, category, status, created_at, storage_files(storage_key, file_name)")
      .eq("id", documentId)
      .maybeSingle();

    if (error || !doc) {
      return NextResponse.json({ success: false, error: "Document not found." }, { status: 404 });
    }

    const docClientId = doc.client_id;
    let actorEmail = profile.email || "portal-user@webintax.com";

    // 2. Authorization & Tenant Isolation Checks
    if (requesterRole === "SUPER_ADMIN" || requesterRole === "ADMIN" || requesterRole === "MANAGER" || requesterRole === "STAFF") {
      const auth = permissionsService.verifyPermission(requesterRole, "VIEW_DOCUMENTS");
      if (!auth.authorized) {
        return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
      }
    } else {
      // Client Portal Caller: MUST own the document
      const clientContext = await getAuthenticatedClientContext();
      if (!clientContext) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
      }
      const callerClientId = clientContext.clientId;
      actorEmail = clientContext.client?.primary_contact_email || actorEmail;

      // Assert tenant boundary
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

    // 3. Resolve storage key
    const storageFiles = (doc as any).storage_files;
    const storageKey =
      (Array.isArray(storageFiles) ? storageFiles[0]?.storage_key : storageFiles?.storage_key) ||
      `vault/documents/${doc.id}-document.pdf`;
    const resolvedFileName =
      (Array.isArray(storageFiles) ? storageFiles[0]?.file_name : storageFiles?.file_name) || doc.title;

    // 4. Generate Pre-signed View/Download URL (Short-lived: 5 minutes) with attachment disposition
    const downloadUrl = await createPresignedViewUrl(storageKey, 300, {
      disposition: "attachment",
      downloadFileName: resolvedFileName,
    });

    // 5. Audit Log Entry: DOCUMENT_DOWNLOADED & Document Audit
    await auditService.logEvent({
      action: "DOCUMENT_DOWNLOADED",
      entityName: "documents",
      entityId: documentId,
      userEmail: actorEmail,
      newValues: {
        document_title: doc.title,
        client_id: docClientId,
        storage_key: storageKey,
        access_granted_at: new Date().toISOString(),
      },
      req,
    });

    return NextResponse.json({
      success: true,
      documentId,
      downloadUrl,
      expiresInSeconds: 300,
      fileName: resolvedFileName,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
