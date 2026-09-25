import { NextRequest, NextResponse } from "next/server";
import { documentStorageService } from "@/lib/services/document-storage.service";
import { getCurrentUserProfile } from "@/lib/auth/auth-service";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: documentId } = await params;
    const userProfile = await getCurrentUserProfile();

    const caller = {
      clientId: userProfile?.role === "CLIENT" ? userProfile.id : undefined,
      role: userProfile?.role || (process.env.NODE_ENV !== "production" ? "ADMIN" : "CLIENT"),
      email: userProfile?.email || "user@webintax.com",
      userId: userProfile?.id,
    };

    await documentStorageService.restoreFromTrash(documentId, caller, req);

    return NextResponse.json({
      success: true,
      message: "Document restored successfully from Trash to active vault.",
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to restore document.";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
