import { NextRequest, NextResponse } from "next/server";
import { documentStorageService } from "@/lib/services/document-storage.service";
import { getCurrentUserProfile } from "@/lib/auth/auth-service";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: documentId } = await params;
    const body = await req.json();
    const { newTitle } = body;

    if (!newTitle || typeof newTitle !== "string" || !newTitle.trim()) {
      return NextResponse.json({ success: false, error: "New document title is required." }, { status: 400 });
    }

    const userProfile = await getCurrentUserProfile();

    const caller = {
      clientId: userProfile?.role === "CLIENT" ? userProfile.id : undefined,
      role: userProfile?.role || (process.env.NODE_ENV !== "production" ? "ADMIN" : "CLIENT"),
      email: userProfile?.email || "user@webintax.com",
      userId: userProfile?.id,
    };

    await documentStorageService.renameDocument(documentId, newTitle.trim(), caller, req);

    return NextResponse.json({
      success: true,
      message: "Document renamed successfully.",
      newTitle: newTitle.trim(),
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to rename document.";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
