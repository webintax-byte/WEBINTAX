import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { UserRole, permissionsService, PermissionCode } from "./permissions.service";

export interface StaffWorkloadMetrics {
  activeTasksCount: number;
  activeTasks: any[];
  overdueTasksCount: number;
  overdueTasks: any[];
  assignedClientsCount: number;
  assignedClients: any[];
  activeServicesCount: number;
  activeServices: any[];
}

export interface StaffMemberWithWorkload {
  id: string;
  name: string;
  email: string;
  phone?: string;
  designation: string;
  qualifications?: string;
  role: UserRole;
  roleId?: string;
  isActive: boolean;
  avatarUrl?: string;
  permissions: PermissionCode[];
  workload: StaffWorkloadMetrics;
  createdAt: string;
}

export class StaffManagementService {
  /**
   * Fetches all staff members with live database workload metrics
   */
  async getAllStaffWithWorkload(): Promise<StaffMemberWithWorkload[]> {
    const supabase = getAdminSupabaseClient();

    try {
      // 1. Fetch profiles with roles, tasks, service requests, and clients in parallel
      const [profilesRes, tasksRes, serviceReqsRes, clientsRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, full_name, email, phone, designation, role_id, is_active, avatar_url, created_at, role:roles(id, name)")
          .order("created_at", { ascending: true }),
        supabase
          .from("tasks")
          .select("id, title, priority, status, due_date, client_id, assigned_to, created_at, client:clients(legal_name)")
          .order("due_date", { ascending: true }),
        supabase
          .from("service_requests")
          .select("id, service_id, client_id, status, target_completion_date, assigned_staff_id, created_at, service:services(name), client:clients(legal_name)")
          .order("created_at", { ascending: false }),
        supabase
          .from("clients")
          .select("id, legal_name, trade_name, client_type, status, assigned_partner_id, created_at")
          .order("legal_name", { ascending: true }),
      ]);

      const now = Date.now();
      const allTasks = tasksRes.data || [];
      const allServices = serviceReqsRes.data || [];
      const allClients = clientsRes.data || [];

      // Default practice team if database profiles are empty
      let profiles = profilesRes.data || [];
      if (profiles.length === 0) {
        profiles = [
          {
            id: "p-yusuf",
            full_name: "Yusuf Ahmed A",
            email: "Yusufahmed@webintax.com",
            phone: "+91 9345 632001",
            designation: "Auditor | Co - Partner",
            role_id: "r-super-admin",
            is_active: true,
            avatar_url: null,
            created_at: new Date().toISOString(),
            role: { id: "r-super-admin", name: "SUPER_ADMIN" },
          },
          {
            id: "p-praveen",
            full_name: "Praveen Vijayan",
            email: "praveen@webintax.com",
            phone: "+91 96292 62608",
            designation: "Auditor | Co - Partner",
            role_id: "r-admin",
            is_active: true,
            avatar_url: null,
            created_at: new Date().toISOString(),
            role: { id: "r-admin", name: "ADMIN" },
          },
          {
            id: "p-aaqib",
            full_name: "Aaqib Musthafa CMA.,",
            email: "Aaqib@webintax.com",
            phone: "+91 6381 139 685",
            designation: "Auditor | Co - Partner",
            role_id: "r-admin",
            is_active: true,
            avatar_url: null,
            created_at: new Date().toISOString(),
            role: { id: "r-admin", name: "ADMIN" },
          },
        ] as any[];
      }

      return profiles.map((p: any) => {
        const staffId = p.id;
        const roleName: UserRole = (p.role?.name || "STAFF").toUpperCase() as UserRole;

        // Filter active tasks assigned to this staff member
        const assignedTasks = allTasks.filter((t: any) => t.assigned_to === staffId);
        const activeTasks = assignedTasks.filter((t: any) => t.status !== "COMPLETED");
        const overdueTasks = activeTasks.filter(
          (t: any) => t.due_date && new Date(t.due_date).getTime() < now
        );

        // Filter active service requests assigned to this staff member
        const assignedServices = allServices.filter(
          (s: any) => s.assigned_staff_id === staffId
        );
        const activeServices = assignedServices.filter(
          (s: any) => s.status !== "COMPLETED" && s.status !== "CANCELLED"
        );

        // Filter assigned clients (either directly assigned partner or related via service requests)
        const assignedClientIds = new Set<string>();
        allClients.forEach((c: any) => {
          if (c.assigned_partner_id === staffId) assignedClientIds.add(c.id);
        });
        assignedServices.forEach((s: any) => {
          if (s.client_id) assignedClientIds.add(s.client_id);
        });

        const assignedClientsList = allClients.filter((c: any) =>
          assignedClientIds.has(c.id)
        );

        return {
          id: p.id,
          name: p.full_name || p.email?.split("@")[0] || "Staff Member",
          email: p.email,
          phone: p.phone || "—",
          designation: p.designation || "Tax & Compliance Associate",
          qualifications: p.qualifications || "Tax Consultant",
          role: roleName,
          roleId: p.role_id,
          isActive: p.is_active !== false,
          avatarUrl: p.avatar_url,
          permissions: permissionsService.getPermissionsForRole(roleName),
          workload: {
            activeTasksCount: activeTasks.length,
            activeTasks: activeTasks.map((t: any) => ({
              id: t.id,
              title: t.title,
              priority: t.priority || "MEDIUM",
              status: t.status,
              dueDate: t.due_date,
              clientName: t.client?.legal_name || "Practice Retainer",
            })),
            overdueTasksCount: overdueTasks.length,
            overdueTasks: overdueTasks.map((t: any) => ({
              id: t.id,
              title: t.title,
              priority: t.priority || "HIGH",
              dueDate: t.due_date,
              clientName: t.client?.legal_name || "Practice Retainer",
            })),
            assignedClientsCount: assignedClientsList.length,
            assignedClients: assignedClientsList.map((c: any) => ({
              id: c.id,
              legalName: c.legal_name,
              clientType: c.client_type,
              status: c.status,
            })),
            activeServicesCount: activeServices.length,
            activeServices: activeServices.map((s: any) => ({
              id: s.id,
              serviceName: s.service?.name || "Statutory Service",
              clientName: s.client?.legal_name || "Client Entity",
              status: s.status,
              targetDate: s.target_completion_date,
            })),
          },
          createdAt: p.created_at || new Date().toISOString(),
        };
      });
    } catch (err) {
      console.error("[StaffManagementService] Error querying staff workload:", err);
      return [];
    }
  }

  /**
  /**
   * Creates a new staff member in Supabase Auth & public.profiles
   */
  async createStaff(params: {
    fullName: string;
    email: string;
    phone?: string;
    designation: string;
    role: UserRole;
    password?: string;
  }): Promise<{ success: boolean; staff?: any; error?: string }> {
    const supabase = getAdminSupabaseClient();
    const cleanEmail = params.email.trim().toLowerCase();
    const initialPassword = params.password?.trim() || "webintax@2026";

    try {
      // 1. Resolve role ID from DB
      const { data: roleRecord } = await supabase
        .from("roles")
        .select("id, name")
        .eq("name", params.role)
        .maybeSingle();

      const roleId =
        roleRecord?.id ||
        (params.role === "SUPER_ADMIN"
          ? "a0000000-0000-0000-0000-000000000001"
          : params.role === "ADMIN"
          ? "a0000000-0000-0000-0000-000000000002"
          : params.role === "MANAGER"
          ? "a0000000-0000-0000-0000-000000000003"
          : "a0000000-0000-0000-0000-000000000004");

      // 2. Check if user already exists in auth
      let authUserId: string | null = null;
      const { data: listData } = await supabase.auth.admin.listUsers();
      const existingUser = listData?.users?.find(
        (u) => u.email?.toLowerCase() === cleanEmail
      );

      if (existingUser) {
        authUserId = existingUser.id;
        await supabase.auth.admin.updateUserById(authUserId, {
          password: initialPassword,
          email_confirm: true,
          user_metadata: {
            full_name: params.fullName,
            designation: params.designation,
            phone: params.phone,
            role: params.role,
            email_verified: true,
          },
        });
      } else {
        const { data: createdAuth, error: authErr } = await supabase.auth.admin.createUser({
          email: cleanEmail,
          password: initialPassword,
          email_confirm: true,
          user_metadata: {
            full_name: params.fullName,
            designation: params.designation,
            phone: params.phone,
            role: params.role,
            email_verified: true,
          },
        });

        if (authErr || !createdAuth?.user) {
          throw new Error(authErr?.message || "Failed to create staff authentication user");
        }
        authUserId = createdAuth.user.id;
      }

      // 3. Upsert into public.profiles
      const { data: newProfile, error: profileErr } = await supabase
        .from("profiles")
        .upsert({
          id: authUserId,
          full_name: params.fullName,
          email: cleanEmail,
          phone: params.phone || null,
          designation: params.designation,
          role_id: roleId,
          is_active: true,
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (profileErr) {
        throw new Error(profileErr.message);
      }

      return {
        success: true,
        staff: {
          ...newProfile,
          role: params.role,
          initialPassword,
        },
      };
    } catch (e: any) {
      console.error("Error creating staff:", e);
      return { success: false, error: e.message || "Failed to create staff member." };
    }
  }

  /**
   * Updates staff role, designation, or contact details
   */
  async updateStaff(
    staffId: string,
    params: {
      fullName?: string;
      phone?: string;
      designation?: string;
      role?: UserRole;
      isActive?: boolean;
    }
  ): Promise<{ success: boolean; error?: string }> {
    const supabase = getAdminSupabaseClient();
    try {
      const updates: any = { updated_at: new Date().toISOString() };
      if (params.fullName) updates.full_name = params.fullName;
      if (params.phone !== undefined) updates.phone = params.phone;
      if (params.designation) updates.designation = params.designation;
      if (params.isActive !== undefined) updates.is_active = params.isActive;

      if (params.role) {
        const { data: roleRecord } = await supabase
          .from("roles")
          .select("id")
          .eq("name", params.role)
          .maybeSingle();
        if (roleRecord?.id) updates.role_id = roleRecord.id;
      }

      await supabase.from("profiles").update(updates).eq("id", staffId);
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  /**
   * Assigns client, service request, or task to a staff member
   */
  async assignEntityToStaff(params: {
    staffId: string;
    entityType: "CLIENT" | "SERVICE" | "TASK";
    entityId: string;
  }): Promise<{ success: boolean; error?: string }> {
    const supabase = getAdminSupabaseClient();
    const { staffId, entityType, entityId } = params;

    try {
      if (entityType === "CLIENT") {
        await supabase
          .from("clients")
          .update({ assigned_partner_id: staffId, updated_at: new Date().toISOString() })
          .eq("id", entityId);
      } else if (entityType === "SERVICE") {
        await supabase
          .from("service_requests")
          .update({ assigned_staff_id: staffId, updated_at: new Date().toISOString() })
          .eq("id", entityId);
      } else if (entityType === "TASK") {
        await supabase
          .from("tasks")
          .update({ assigned_to: staffId, updated_at: new Date().toISOString() })
          .eq("id", entityId);
      }
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }
}

export const staffManagementService = new StaffManagementService();
