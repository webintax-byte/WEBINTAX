import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { UserRole } from "@/lib/supabase/middleware";

export interface CurrentUserProfile {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  roleId: string;
  companyName?: string;
  panNumber?: string;
  isActive: boolean;
  createdAt: string;
}

/**
 * Returns the currently authenticated user by validating session JWT server-side.
 */
export async function getCurrentUser() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }
  return user;
}

/**
 * Returns the authenticated user's complete profile joined with their role.
 * Queries database server-side — never relies on client-supplied data.
 */
export async function getCurrentUserProfile(): Promise<CurrentUserProfile | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  const adminClient = getAdminSupabaseClient();

  const { data: profile, error } = await adminClient
    .from("profiles")
    .select("*, roles(name)")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !profile) {
    // If profile doesn't exist yet, return minimal profile from auth metadata
    const metaRole = (user.user_metadata?.role as UserRole) || "CLIENT";
    return {
      id: user.id,
      email: user.email || "",
      fullName: user.user_metadata?.full_name || user.email?.split("@")[0] || "User",
      phone: user.user_metadata?.phone,
      role: metaRole,
      roleId: "",
      companyName: user.user_metadata?.company_name,
      isActive: true,
      createdAt: user.created_at,
    };
  }

  const roleRelation = profile.roles as unknown as { name?: UserRole } | null;
  const role: UserRole = roleRelation?.name || (user.user_metadata?.role as UserRole) || "CLIENT";

  return {
    id: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    phone: profile.phone || undefined,
    role,
    roleId: profile.role_id,
    companyName: profile.company_name || undefined,
    panNumber: profile.pan_number || undefined,
    isActive: profile.is_active,
    createdAt: profile.created_at,
  };
}

/**
 * Ensures user is authenticated; throws if not.
 */
export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

/**
 * Ensures user has one of the allowed roles.
 */
export async function requireRole(allowedRoles: UserRole[]): Promise<CurrentUserProfile> {
  await requireAuth();
  const profile = await getCurrentUserProfile();

  if (!profile || !allowedRoles.includes(profile.role)) {
    throw new Error("FORBIDDEN");
  }

  return profile;
}

export async function requireStaff(): Promise<CurrentUserProfile> {
  return requireRole(["SUPER_ADMIN", "ADMIN", "MANAGER", "STAFF"]);
}

export async function requireClient(): Promise<CurrentUserProfile> {
  return requireRole(["CLIENT"]);
}
