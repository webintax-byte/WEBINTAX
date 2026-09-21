import { createClient } from "@supabase/supabase-js";

/**
 * Privileged Supabase client using the service role key.
 * STRICT SECURITY WARNING: NEVER expose this client to the browser or import in client components!
 */
export function getAdminSupabaseClient() {
  if (typeof window !== "undefined") {
    throw new Error("FATAL: getAdminSupabaseClient cannot be invoked on the client side!");
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

  if (!serviceRoleKey) {
    console.warn("SUPABASE_SERVICE_ROLE_KEY is not configured in server environment.");
  }

  return createClient(
    supabaseUrl || "https://placeholder-project.supabase.co",
    serviceRoleKey || "placeholder-service-role-key",
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
