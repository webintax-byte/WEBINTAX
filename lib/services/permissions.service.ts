export type UserRole = "SUPER_ADMIN" | "ADMIN" | "MANAGER" | "STAFF" | "CLIENT";

export type PermissionCode =
  // Clients
  | "VIEW_CLIENTS"
  | "CREATE_CLIENTS"
  | "EDIT_CLIENTS"
  | "DELETE_CLIENTS"
  // Documents
  | "VIEW_DOCUMENTS"
  | "UPLOAD_DOCUMENTS"
  | "DELETE_DOCUMENTS"
  // Invoices
  | "VIEW_INVOICES"
  | "CREATE_INVOICES"
  | "EDIT_INVOICES"
  // Leads
  | "VIEW_LEADS"
  | "EDIT_LEADS"
  // Reports
  | "VIEW_REPORTS"
  // Management
  | "MANAGE_SERVICES"
  | "MANAGE_TEAM"
  | "MANAGE_SETTINGS";

export interface PermissionDefinition {
  code: PermissionCode;
  name: string;
  category: "Clients" | "Documents" | "Invoices" | "Leads" | "Reports" | "Management";
  description: string;
}

export const PERMISSIONS_CATALOG: PermissionDefinition[] = [
  // Clients
  {
    code: "VIEW_CLIENTS",
    name: "View Client Master",
    category: "Clients",
    description: "Access client directories, legal entities, and compliance filings.",
  },
  {
    code: "CREATE_CLIENTS",
    name: "Create Client Profile",
    category: "Clients",
    description: "Onboard new individual and corporate retainers.",
  },
  {
    code: "EDIT_CLIENTS",
    name: "Edit Client Master",
    category: "Clients",
    description: "Modify PAN, GSTIN, directors, and statutory details.",
  },
  {
    code: "DELETE_CLIENTS",
    name: "Delete / Archive Client",
    category: "Clients",
    description: "Deactivate or purge client accounts from the portal.",
  },

  // Documents
  {
    code: "VIEW_DOCUMENTS",
    name: "View Document Vault",
    category: "Documents",
    description: "Inspect uploaded client records, KYC, and financial statements.",
  },
  {
    code: "UPLOAD_DOCUMENTS",
    name: "Upload / Seal Documents",
    category: "Documents",
    description: "Upload verified filings, tax certificates, and audit working papers.",
  },
  {
    code: "DELETE_DOCUMENTS",
    name: "Delete Stored Documents",
    category: "Documents",
    description: "Permanently delete files from the Cloudflare R2 vault.",
  },

  // Invoices
  {
    code: "VIEW_INVOICES",
    name: "View Invoices & Billing",
    category: "Invoices",
    description: "Inspect generated invoices, payment status, and receivables.",
  },
  {
    code: "CREATE_INVOICES",
    name: "Generate Tax Invoices",
    category: "Invoices",
    description: "Issue new GST-compliant invoices with line items.",
  },
  {
    code: "EDIT_INVOICES",
    name: "Edit / Cancel Invoices",
    category: "Invoices",
    description: "Modify rates, apply discounts, or cancel issued invoices.",
  },

  // Leads
  {
    code: "VIEW_LEADS",
    name: "View Inbound Leads",
    category: "Leads",
    description: "Inspect incoming advisory inquiries and prospective client pipeline.",
  },
  {
    code: "EDIT_LEADS",
    name: "Edit / Convert Leads",
    category: "Leads",
    description: "Update lead status, log follow-ups, and convert to retainers.",
  },

  // Reports
  {
    code: "VIEW_REPORTS",
    name: "View MIS & Practice Reports",
    category: "Reports",
    description: "Access financial analytics, realization ratios, and workload reports.",
  },

  // Management
  {
    code: "MANAGE_SERVICES",
    name: "Manage Statutory Services",
    category: "Management",
    description: "Configure service catalogue, statutory workflows, and pricing tiers.",
  },
  {
    code: "MANAGE_TEAM",
    name: "Manage Staff & Permissions",
    category: "Management",
    description: "Create staff accounts, assign roles, and configure access permissions.",
  },
  {
    code: "MANAGE_SETTINGS",
    name: "Manage Practice Settings",
    category: "Management",
    description: "Modify firm details, partner branding, email SMTP, and audit configs.",
  },
];

export const ROLE_PERMISSIONS_MATRIX: Record<UserRole, PermissionCode[]> = {
  SUPER_ADMIN: [
    "VIEW_CLIENTS",
    "CREATE_CLIENTS",
    "EDIT_CLIENTS",
    "DELETE_CLIENTS",
    "VIEW_DOCUMENTS",
    "UPLOAD_DOCUMENTS",
    "DELETE_DOCUMENTS",
    "VIEW_INVOICES",
    "CREATE_INVOICES",
    "EDIT_INVOICES",
    "VIEW_LEADS",
    "EDIT_LEADS",
    "VIEW_REPORTS",
    "MANAGE_SERVICES",
    "MANAGE_TEAM",
    "MANAGE_SETTINGS",
  ],
  ADMIN: [
    "VIEW_CLIENTS",
    "CREATE_CLIENTS",
    "EDIT_CLIENTS",
    "DELETE_CLIENTS",
    "VIEW_DOCUMENTS",
    "UPLOAD_DOCUMENTS",
    "DELETE_DOCUMENTS",
    "VIEW_INVOICES",
    "CREATE_INVOICES",
    "EDIT_INVOICES",
    "VIEW_LEADS",
    "EDIT_LEADS",
    "VIEW_REPORTS",
    "MANAGE_SERVICES",
    "MANAGE_TEAM",
  ],
  MANAGER: [
    "VIEW_CLIENTS",
    "CREATE_CLIENTS",
    "EDIT_CLIENTS",
    "VIEW_DOCUMENTS",
    "UPLOAD_DOCUMENTS",
    "VIEW_INVOICES",
    "CREATE_INVOICES",
    "EDIT_INVOICES",
    "VIEW_LEADS",
    "EDIT_LEADS",
    "VIEW_REPORTS",
    "MANAGE_SERVICES",
  ],
  STAFF: [
    "VIEW_CLIENTS",
    "VIEW_DOCUMENTS",
    "UPLOAD_DOCUMENTS",
    "VIEW_INVOICES",
    "VIEW_LEADS",
  ],
  CLIENT: [
    "VIEW_DOCUMENTS",
    "UPLOAD_DOCUMENTS",
    "VIEW_INVOICES",
  ],
};

export class PermissionsService {
  /**
   * Evaluates if a role has a given permission
   */
  public hasPermission(role: UserRole | string, permission: PermissionCode): boolean {
    const normalizedRole = (role || "").toUpperCase() as UserRole;
    const permissions = ROLE_PERMISSIONS_MATRIX[normalizedRole] || [];
    return permissions.includes(permission);
  }

  /**
   * Retrieves all permissions assigned to a role
   */
  public getPermissionsForRole(role: UserRole | string): PermissionCode[] {
    const normalizedRole = (role || "").toUpperCase() as UserRole;
    return ROLE_PERMISSIONS_MATRIX[normalizedRole] || [];
  }

  /**
   * Server-side permission validator for API endpoints
   */
  public verifyPermission(
    userRole: string | undefined,
    requiredPermission: PermissionCode
  ): { authorized: boolean; error?: string } {
    if (!userRole) {
      return {
        authorized: false,
        error: `Forbidden: Missing user role for '${requiredPermission}' permission.`,
      };
    }

    const isAllowed = this.hasPermission(userRole, requiredPermission);
    if (!isAllowed) {
      return {
        authorized: false,
        error: `Forbidden: User role '${userRole}' lacks '${requiredPermission}' permission.`,
      };
    }

    return { authorized: true };
  }
}

export const permissionsService = new PermissionsService();
