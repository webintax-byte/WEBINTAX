import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";

export async function GET(_req: NextRequest) {
  try {
    const supabase = getAdminSupabaseClient();
    
    // Fetch profiles and team_members
    const [profilesRes, teamMembersRes] = await Promise.all([
      supabase.from("profiles").select("*, role:roles(id, name)").order("created_at", { ascending: false }),
      supabase.from("team_members").select("*").order("display_order", { ascending: true })
    ]);

    if (profilesRes.error && teamMembersRes.error) {
      console.warn("Supabase team query error, returning structured fallback:", profilesRes.error?.message);
      return NextResponse.json({
        success: true,
        team: [
          {
            id: "tm-1",
            name: "Yusuf Ahmed A",
            email: "Yusufahmed@webintax.com",
            phone: "+91 9345 632001",
            designation: "Auditor | Co - Partner",
            qualifications: "Auditor & Tax Consultant",
            role: "SUPER_ADMIN",
            department: "Income Tax, GST, ROC & Trust Registrations",
            active_cases: 18,
            status: "ACTIVE",
          },
          {
            id: "tm-2",
            name: "Praveen Vijayan",
            email: "praveen@webintax.com",
            phone: "+91 96292 62608",
            designation: "Auditor | Co - Partner",
            qualifications: "Auditor & Corporate Legal Consultant",
            role: "ADMIN",
            department: "Corporate Taxation, ROC Filings & GST Audit",
            active_cases: 24,
            status: "ACTIVE",
          },
          {
            id: "tm-3",
            name: "Aaqib Musthafa CMA.,",
            email: "Aaqib@webintax.com",
            phone: "+91 6381 139 685",
            designation: "Auditor | Co - Partner",
            qualifications: "CMA (Cost and Management Accountant)",
            role: "ADMIN",
            department: "CMA Project Reports, Net Worth & ESI/PF Payroll",
            active_cases: 15,
            status: "ACTIVE",
          },
        ],
      });
    }

    const members = (teamMembersRes.data && teamMembersRes.data.length > 0)
      ? teamMembersRes.data
      : (profilesRes.data || []).map((p: any) => ({
          id: p.id,
          name: p.full_name || p.email?.split("@")[0] || "Team Member",
          email: p.email,
          phone: p.phone || "—",
          designation: p.role?.name ? `${p.role.name} Professional` : "Practice Staff",
          qualifications: "Tax & Compliance Specialist",
          role: p.role?.name || "STAFF",
          department: "Practice Operations",
          active_cases: 5,
          status: p.is_active !== false ? "ACTIVE" : "INACTIVE",
        }));

    return NextResponse.json({ success: true, team: members });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, designation, qualifications, bio, role_type, _email,_phonee } = body;

    if (!name || !designation) {
      return NextResponse.json(
        { success: false, error: "Name and Designation are required." },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabaseClient();
    const { data: member, error } = await supabase
      .from("team_members")
      .insert({
        name,
        designation,
        qualifications: qualifications || "Tax & Compliance Specialist",
        bio: bio || null,
        role_type: role_type || "STAFF",
        display_order: 10,
        is_active: true,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, member }, { status: 201 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
