import { NextRequest, NextResponse } from "next/server";
import {
  PERMISSIONS_CATALOG,
  ROLE_PERMISSIONS_MATRIX,
} from "@/lib/services/permissions.service";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    success: true,
    roles: ["SUPER_ADMIN", "ADMIN", "MANAGER", "STAFF"],
    permissions: PERMISSIONS_CATALOG,
    matrix: ROLE_PERMISSIONS_MATRIX,
  });
}
