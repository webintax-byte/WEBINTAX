import { createClient } from "@supabase/supabase-js";
import fs from "fs";

const envFile = fs.readFileSync(".env.local", "utf8");
const getVal = (key) => {
  const match = envFile.match(new RegExp(key + '=\\\"?(.*?)\\\"?$|^' + key + '=(.*)', 'm'));
  return (match?.[1] || match?.[2] || "").replace(/^[\"']|[\"']$/g, "").trim();
};

const supabaseUrl = getVal("NEXT_PUBLIC_SUPABASE_URL");
const serviceRoleKey = getVal("SUPABASE_SERVICE_ROLE_KEY");

const supabase = createClient(supabaseUrl, serviceRoleKey);

const PARTNERS = [
  {
    name: "Yusuf Ahmed A",
    designation: "Auditor | Co - Partner",
    qualifications: "Auditor & Tax Consultant",
    bio: "Co-Partner and Auditor at WEBINTAX. Specializing in Income Tax, GST, ROC statutory governance, and Trust/NGO registrations.",
    photo_url: "/images/cards/yusuf-ahmed-card.jpg",
    role_type: "PARTNER_CA",
    display_order: 1,
    is_active: true,
  },
  {
    name: "Praveen Vijayan",
    designation: "Auditor | Co - Partner",
    qualifications: "Auditor & Corporate Legal Consultant",
    bio: "Co-Partner and Auditor at WEBINTAX. Leading business incorporation, GST compliance, input tax credit optimization, and corporate accounting.",
    photo_url: "/images/cards/praveen-vijayan-card.jpg",
    role_type: "PARTNER_CA",
    display_order: 2,
    is_active: true,
  },
  {
    name: "Aaqib Musthafa CMA.,",
    designation: "Auditor | Co - Partner",
    qualifications: "CMA (Cost and Management Accountant)",
    bio: "Co-Partner and Auditor at WEBINTAX. Certified Cost and Management Accountant heading project appraisal reports (CMA reports), net worth certificates, and ESI/PF labor law payroll compliance.",
    photo_url: "/images/cards/aaqib-musthafa-card.jpg",
    role_type: "PARTNER_CA",
    display_order: 3,
    is_active: true,
  },
];

async function sync() {
  console.log("Syncing official WEBINTAX partners to team_members table...");
  
  // Clear any existing dummy partners if desired or upsert
  for (const partner of PARTNERS) {
    const { data: existing } = await supabase
      .from("team_members")
      .select("id")
      .eq("name", partner.name)
      .maybeSingle();

    if (existing) {
      await supabase.from("team_members").update(partner).eq("id", existing.id);
      console.log(`Updated partner: ${partner.name}`);
    } else {
      await supabase.from("team_members").insert(partner);
      console.log(`Inserted partner: ${partner.name}`);
    }
  }

  const { data: allMembers } = await supabase.from("team_members").select("*");
  console.log("Current team_members in database:", allMembers?.map(m => ({ name: m.name, designation: m.designation })));
}

sync();
