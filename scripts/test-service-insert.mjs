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

async function testInsert() {
  const { data: cat } = await supabase.from("service_categories").select("id").limit(1).single();
  const testSlug = "test-service-doc-checklist";
  
  const testData = {
    category_id: cat.id,
    name: "Test Dynamic Service",
    slug: testSlug,
    short_description: "Test short description",
    full_description: "Test full description overview",
    base_price: 1999,
    govt_fee: 0,
    turnaround_days: 3,
    deliverables: ["Deliverable 1", "Deliverable 2"],
    requirements: {
      tagline: "Speedy Verification",
      who_needs_it: ["Sole Proprietors", "Startups"],
      eligibility: ["Active PAN", "Indian Citizen"],
      benefits: ["Fast processing", "Zero penalty"],
      required_documents: [
        { name: "PAN Card", description: "Clear scanned copy of PAN", is_mandatory: true },
        { name: "Aadhaar Card", description: "Front and back copy", is_mandatory: true }
      ],
      process_steps: [
        { step: 1, title: "Online Application", description: "Fill form" },
        { step: 2, title: "Specialist Review", description: "Verification" }
      ],
      faqs: [
        { question: "Is physical visit required?", answer: "No, 100% online." }
      ],
      pricing_text: "Starting from ₹1,999 all-inclusive"
    },
    is_active: true
  };

  const { data, error } = await supabase.from("services").upsert(testData, { onConflict: "slug" }).select().single();
  console.log("Upsert result:", data ? "SUCCESS: " + data.id : "ERROR: " + error?.message);

  // Clean up test
  if (data?.id) {
    await supabase.from("services").delete().eq("id", data.id);
    console.log("Cleaned up test row.");
  }
}

testInsert();
