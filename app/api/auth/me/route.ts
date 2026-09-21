import { NextResponse } from "next/server";
import { getCurrentUserProfile } from "@/lib/auth/auth-service";

export async function GET() {
  try {
    const profile = await getCurrentUserProfile();

    if (!profile) {
      return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
    }

    return NextResponse.json({
      authenticated: true,
      user: profile,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Error retrieving profile";
    return NextResponse.json({ authenticated: false, error: errorMsg }, { status: 500 });
  }
}
