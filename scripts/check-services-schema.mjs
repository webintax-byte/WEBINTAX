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

async function checkSchema() {
  console.log("Checking service_categories...");
  const { data: categories, error: _catErr } = await supabase
    .from("service_categories")
    .select("*");
  console.log("Categories:", categories);

  console.log("Checking services...");
  const { data: services, error: _srvErr } = await supabase
    .from("services")
    .select("*")
    .limit(1);
  console.log("Services sample:", services, srvErr || "");
}

checkSchema();
