import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export type UserRole = "SUPER_ADMIN" | "ADMIN" | "MANAGER" | "STAFF" | "CLIENT";

export interface SessionContext {
  supabaseResponse: NextResponse;
  user: {
    id: string;
    email?: string;
    role?: UserRole;
    fullName?: string;
  } | null;
}

/**
 * Updates Supabase auth session cookies and retrieves user profile details.
 */
export async function updateSession(request: NextRequest): Promise<SessionContext> {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  if (!supabaseUrl || !supabaseAnonKey) {
    return {
      supabaseResponse,
      user: null,
    };
  }

  try {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    });

    // getUser() sends a request to the Supabase Auth server to securely validate the JWT token.
    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !authUser) {
      return {
        supabaseResponse,
        user: null,
      };
    }

    // Fetch the role from public.profiles joined with public.roles server-side
    let role: UserRole = (authUser.user_metadata?.role as UserRole) || "CLIENT";
    let fullName: string = authUser.user_metadata?.full_name || "";

    try {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, role_id, roles(name)")
        .eq("id", authUser.id)
        .maybeSingle();

      if (profile) {
        if (profile.full_name) fullName = profile.full_name;
        // Handle the relation roles: { name: ... }
        const roleRelation = profile.roles as unknown as { name?: UserRole } | null;
        if (roleRelation?.name) {
          role = roleRelation.name;
        }
      }
    } catch (err) {
      console.error("[Middleware] Error querying profile role:", err);
    }

    return {
      supabaseResponse,
      user: {
        id: authUser.id,
        email: authUser.email,
        role,
        fullName,
      },
    };
  } catch (outerErr) {
    console.error("[Middleware] Unexpected error in updateSession:", outerErr);
    return {
      supabaseResponse,
      user: null,
    };
  }
}
