import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { getCurrentUserProfile } from "@/lib/auth/auth-service";
import { getStorageProvider } from "@/lib/storage/cloudflare-r2-provider";

export const dynamic = "force-dynamic";

/**
 * GET /api/documents/trash
 * Lists trashed documents with remaining retention days out of 30.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const clientIdParam = searchParams.get("clientId");

    const userProfile = await getCurrentUserProfile();
    const effectiveRole = userProfile?.role || (process.env.NODE_ENV !== "production" ? "SUPER_ADMIN" : "CLIENT");

    let effectiveClientId: string | undefined = clientIdParam || undefined;
    if (effectiveRole === "CLIENT") {
      effectiveClientId = userProfile?.id;
    }

    const supabase = getAdminSupabaseClient();
    let query = supabase
      .from("documents")
      .select("*, client:clients(legal_name), storage_files(storage_key, file_name, file_size_bytes, mime_type)")
      .eq("is_archived", true)
      .order("deleted_at", { ascending: false });

    if (effectiveClientId) {
      query = query.eq("client_id", effectiveClientId);
    }

    const { data: docs, error } = await query;
    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const now = Date.now();
    const trashedDocuments = (docs || []).map((d: any) => {
      const deletedAtMs = d.deleted_at ? new Date(d.deleted_at).getTime() : now;
      const expiresAtMs = d.trash_expires_at ? new Date(d.trash_expires_at).getTime() : deletedAtMs + 30 * 24 * 60 * 60 * 1000;
      const daysRemaining = Math.max(0, Math.ceil((expiresAtMs - now) / (1000 * 60 * 60 * 24)));

      const storageFiles = d.storage_files;

      return {
        id: d.id,
        clientId: d.client_id,
        clientName: d.client?.legal_name,
        serviceRequestId: d.service_request_id,
        title: d.title,
        category: d.category,
        deletedAt: d.deleted_at,
        trashExpiresAt: d.trash_expires_at,
        daysRemaining,
        retentionDaysTotal: 30,
        fileName: Array.isArray(storageFiles) ? storageFiles[0]?.file_name : storageFiles?.file_name,
        fileSizeBytes: Array.isArray(storageFiles) ? storageFiles[0]?.file_size_bytes : storageFiles?.file_size_bytes,
        mimeType: Array.isArray(storageFiles) ? storageFiles[0]?.mime_type : storageFiles?.mime_type,
        storageKey: Array.isArray(storageFiles) ? storageFiles[0]?.storage_key : storageFiles?.storage_key,
      };
    });

    return NextResponse.json({
      success: true,
      trash: trashedDocuments,
      totalCount: trashedDocuments.length,
      retentionPolicyDays: 30,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load Trash.";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

/**
 * DELETE /api/documents/trash
 * Permanently purges documents whose 30-day retention has expired.
 */
export async function DELETE(_req: NextRequest) {
  try {
    const userProfile = await getCurrentUserProfile();
    const effectiveRole = userProfile?.role || (process.env.NODE_ENV !== "production" ? "SUPER_ADMIN" : null);

    if (effectiveRole !== "SUPER_ADMIN" && effectiveRole !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Forbidden: Super Admin or Admin authorization required to purge Trash." },
        { status: 403 }
      );
    }

    const supabase = getAdminSupabaseClient();
    const storage = getStorageProvider();
    const nowIso = new Date().toISOString();

    // Find documents expired past 30 days
    const { data: expiredDocs, error } = await supabase
      .from("documents")
      .select("id, storage_files(storage_key)")
      .eq("is_archived", true)
      .lte("trash_expires_at", nowIso);

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    let purgedCount = 0;

    for (const doc of expiredDocs || []) {
      const storageFiles = (doc as any).storage_files;
      const key = Array.isArray(storageFiles) ? storageFiles[0]?.storage_key : storageFiles?.storage_key;
      if (key) {
        try {
          await storage.deleteFile(key);
        } catch (e) {
          console.warn("[Trash Purge] R2 delete notice:", e);
        }
      }

      await supabase.from("documents").delete().eq("id", doc.id);
      purgedCount++;
    }

    return NextResponse.json({
      success: true,
      purgedCount,
      message: `Permanently purged ${purgedCount} expired documents from Trash.`,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to purge Trash.";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
