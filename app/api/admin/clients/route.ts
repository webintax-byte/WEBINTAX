import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || undefined;
    const status = searchParams.get("status") || undefined;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const supabase = getAdminSupabaseClient();
    let query = supabase
      .from("clients")
      .select("*, assigned_manager:profiles!assigned_manager_id(id, full_name, email)", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (status && status !== "ALL") {
      query = query.eq("status", status.toUpperCase());
    }

    if (search) {
      const q = `%${search.trim()}%`;
      query = query.or(
        `legal_name.ilike.${q},trade_name.ilike.${q},primary_contact_name.ilike.${q},primary_contact_email.ilike.${q},primary_contact_phone.ilike.${q},pan.ilike.${q},gstin.ilike.${q}`
      );
    }

    const { data, count, error } = await query;

    if (error) {
      console.error("Error querying clients:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      clients: data || [],
      total: count || 0,
      page,
      limit,
      totalPages: Math.ceil((count || 0) / limit),
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      legal_name,
      trade_name,
      constitution,
      pan,
      gstin,
      cin,
      primary_contact_name,
      primary_contact_email,
      primary_contact_phone,
      city,
      state,
      pincode,
      registered_address,
      assigned_manager_id,
      password,
    } = body;

    if (!legal_name || !primary_contact_name || !primary_contact_email || !primary_contact_phone) {
      return NextResponse.json(
        { success: false, error: "Legal Name, Contact Name, Email, and Phone are mandatory." },
        { status: 400 }
      );
    }

    const cleanEmail = primary_contact_email.trim().toLowerCase();
    const initialPassword = password?.trim() || "webintax@2026";
    const supabase = getAdminSupabaseClient();

    // 1. Create or link user in Supabase Auth
    let authUserId: string | null = null;
    const { data: listData } = await supabase.auth.admin.listUsers();
    const existingAuthUser = listData?.users?.find(
      (u) => u.email?.toLowerCase() === cleanEmail
    );

    if (existingAuthUser) {
      authUserId = existingAuthUser.id;
      // Update metadata with company details
      await supabase.auth.admin.updateUserById(authUserId, {
        email_confirm: true,
        user_metadata: {
          role: "CLIENT",
          full_name: primary_contact_name.trim(),
          company_name: legal_name.trim(),
          phone: primary_contact_phone.trim(),
        },
      });
    } else {
      const { data: createdAuth, error: authErr } = await supabase.auth.admin.createUser({
        email: cleanEmail,
        password: initialPassword,
        email_confirm: true,
        user_metadata: {
          role: "CLIENT",
          full_name: primary_contact_name.trim(),
          company_name: legal_name.trim(),
          phone: primary_contact_phone.trim(),
        },
      });

      if (authErr || !createdAuth?.user) {
        console.error("Auth creation warning for client:", authErr);
      } else {
        authUserId = createdAuth.user.id;
      }
    }

    // 2. Upsert into public.profiles if auth user exists
    const CLIENT_ROLE_ID = "a0000000-0000-0000-0000-000000000005";
    if (authUserId) {
      await supabase.from("profiles").upsert({
        id: authUserId,
        email: cleanEmail,
        full_name: primary_contact_name.trim(),
        phone: primary_contact_phone.trim(),
        role_id: CLIENT_ROLE_ID,
        is_active: true,
        updated_at: new Date().toISOString(),
      });
    }

    // 3. Insert client entity record
    const { data, error } = await supabase
      .from("clients")
      .insert({
        profile_id: authUserId,
        legal_name: legal_name.trim(),
        trade_name: trade_name?.trim() || null,
        constitution: constitution || "Private Limited Company",
        pan: pan?.trim().toUpperCase() || null,
        gstin: gstin?.trim().toUpperCase() || null,
        cin: cin?.trim().toUpperCase() || null,
        primary_contact_name: primary_contact_name.trim(),
        primary_contact_email: cleanEmail,
        primary_contact_phone: primary_contact_phone.trim(),
        city: city?.trim() || null,
        state: state?.trim() || null,
        pincode: pincode?.trim() || null,
        registered_address: registered_address?.trim() || null,
        assigned_manager_id: assigned_manager_id || null,
        status: "ACTIVE",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating client:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json(
      {
        success: true,
        client: data,
        credentials: {
          email: cleanEmail,
          password: initialPassword,
        },
        message: "Client onboarded successfully. Portal login credentials provisioned.",
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
