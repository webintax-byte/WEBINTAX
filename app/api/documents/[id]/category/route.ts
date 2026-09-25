import { NextRequest, NextResponse } from "next/server";
import { documentStorageService } from "@/lib/services/document-storage.service";
import { getCurrentUserProfile } from "@/lib/auth/auth-service";
import { DocumentCategory, DOCUMENT_CATEGORIES } from "@/types/documents";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: documentId } = await params;
    const body = await req.json();
    const { category } = body;

    if (!category || !DOCUMENT_CATEGORIES.includes(category)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid document category. Must be one of: ${DOCUMENT_CATEGORIES.join(", ")}`,
        },
        { status: 400 }
      );
    }

    const userProfile = await getCurrentUserProfile();

    const caller = {
      clientId: userProfile?.role === "CLIENT" ? userProfile.id : undefined,
      role: userProfile?.role || (process.env.NODE_ENV !== "production" ? "ADMIN" : "CLIENT"),
      email: userProfile?.email || "user@webintax.com",
      userId: userProfile?.id,
    };

    await documentStorageService.changeCategory(documentId, category as DocumentCategory, caller, req);

    return NextResponse.json({
      success: true,
      message: "Document category updated successfully.",
      category,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to change document category.";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
