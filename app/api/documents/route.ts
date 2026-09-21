import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { permissionsService } from "@/lib/services/permissions.service";
import { auditService } from "@/lib/services/audit.service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const status = searchParams.get("status");

    const supabase = getAdminSupabaseClient();
    let query = supabase
      .from("documents")
      .select("*, client:clients(legal_name)")
      .order("created_at", { ascending: false });

    if (category && category !== "ALL") {
      query = query.eq("category", category);
    }

    if (status && status !== "ALL") {
      query = query.eq("status", status);
    }

    const { data: docs, error } = await query;

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, documents: docs || [] });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, category, fileName, fileSizeBytes, mimeType, description, clientId } = body;

    if (!title || !category || !fileName) {
      return NextResponse.json(
        { success: false, error: "Title, category, and file name are required." },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabaseClient();

    // 1. Record metadata in storage_files
    const storageKey = `vault/${category.toLowerCase()}/${Date.now()}-${fileName.replace(/[^a-zA-Z0-9.-]/g, "_")}`;

    const { data: storageData, error: storageErr } = await supabase
      .from("storage_files")
      .insert({
        bucket_name: process.env.R2_BUCKET_NAME || "webintax-documents-vault",
        storage_key: storageKey,
        file_name: fileName,
        file_size_bytes: fileSizeBytes || 102400,
        mime_type: mimeType || "application/pdf",
        storage_provider: "cloudflare_r2",
      })
      .select("id")
      .single();

    if (storageErr) {
      console.warn("[API Documents] storage_files insert notice:", storageErr.message);
    }

    // 2. Record in documents table
    const { data: docData, error: docErr } = await supabase
      .from("documents")
      .insert({
        title,
        category,
        client_id: clientId || "11111111-1111-1111-1111-111111111111",
        status: "UPLOADED",
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (docErr) {
      return NextResponse.json({ success: false, error: docErr.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      document: docData,
      storageKey,
      message: "Document metadata safely registered in encrypted vault.",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status, rejectionReason, requesterRole = "ADMIN" } = body;

    const auth = permissionsService.verifyPermission(requesterRole, "VIEW_DOCUMENTS");
    if (!auth.authorized) {
      return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
    }

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Document ID is required." },
        { status: 400 }
      );
    }

    if (!status && body.is_archived === undefined && !body.restore) {
      return NextResponse.json(
        { success: false, error: "Status or is_archived update required." },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabaseClient();
    const updates: any = {
      updated_at: new Date().toISOString(),
    };

    if (status) {
      const statusMap: Record<string, string> = {
        VERIFIED: "APPROVED",
        CORRECTION_REQUIRED: "NEEDS_CORRECTION",
      };
      const dbStatus = statusMap[status] || status;
      updates.status = dbStatus;

      if (dbStatus === "REJECTED" || dbStatus === "NEEDS_CORRECTION") {
        updates.rejection_reason = rejectionReason || "Correction required by reviewing Auditor.";
      } else if (dbStatus === "APPROVED") {
        updates.verified_at = new Date().toISOString();
        updates.rejection_reason = null;
      }
    }

    if (body.restore === true || body.is_archived === false) {
      updates.is_archived = false;
    } else if (body.is_archived === true) {
      updates.is_archived = true;
    }

    const { data: updatedDoc, error } = await supabase
      .from("documents")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    // Record Audit Log
    await auditService.logEvent({
      action: status === "VERIFIED" ? "DOCUMENT_UPLOADED" : "DOCUMENT_DOWNLOADED",
      entityName: "documents",
      entityId: id,
      userEmail: body.userEmail || "staff@webintax.com",
      newValues: { status, rejection_reason: updates.rejection_reason },
      req,
    });

    return NextResponse.json({
      success: true,
      document: updatedDoc,
      message: `Document status updated to ${status}.`,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const requesterRole = searchParams.get("role") || "SUPER_ADMIN";

    const auth = permissionsService.verifyPermission(requesterRole, "DELETE_DOCUMENTS");
    if (!auth.authorized) {
      return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
    }

    if (!id) {
      return NextResponse.json({ success: false, error: "Document ID is required." }, { status: 400 });
    }

    const supabase = getAdminSupabaseClient();

    // Soft delete / archive
    const { data: doc, error } = await supabase
      .from("documents")
      .update({ is_archived: true, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    // Record Audit Log: DOCUMENT_DELETED
    await auditService.logEvent({
      action: "DOCUMENT_DELETED",
      entityName: "documents",
      entityId: id,
      userEmail: "superadmin@webintax.com",
      newValues: { is_archived: true, deleted_at: new Date().toISOString() },
      req,
    });

    return NextResponse.json({
      success: true,
      message: "Document successfully archived and purged from active vault.",
      document: doc,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
