import { NextRequest, NextResponse } from "next/server";
import {
  getAllServices,
  createService,
  getCategories,
} from "@/lib/services/service-catalogue";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get("categoryId") || undefined;
    const categorySlug = searchParams.get("categorySlug") || undefined;
    const search = searchParams.get("search") || undefined;
    const activeOnly = searchParams.get("activeOnly") === "true";

    const [services, categories] = await Promise.all([
      getAllServices({ activeOnly: activeOnly ? true : false, categoryId, categorySlug, search }),
      getCategories(),
    ]);

    return NextResponse.json({
      success: true,
      services,
      categories,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    console.error("[API Admin Services GET] Error:", err);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      category_id,
      name,
      slug,
      short_description,
      full_description,
      base_price,
      govt_fee,
      turnaround_days,
      deliverables,
      requirements,
      is_active,
    } = body;

    if (!category_id || !name || !slug) {
      return NextResponse.json(
        { success: false, error: "Category ID, Name, and Slug are mandatory." },
        { status: 400 }
      );
    }

    const newService = await createService({
      category_id,
      name,
      slug: slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-"),
      short_description: short_description || "",
      full_description: full_description || "",
      base_price: Number(base_price) || 0,
      govt_fee: Number(govt_fee) || 0,
      turnaround_days: Number(turnaround_days) || 5,
      deliverables: deliverables || [],
      requirements: requirements || {},
      is_active: is_active !== false,
    });

    return NextResponse.json(
      {
        success: true,
        service: newService,
        message: "Service created successfully.",
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    console.error("[API Admin Services POST] Error:", err);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
