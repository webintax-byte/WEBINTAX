export type UserRole = 
  | "super_admin" 
  | "admin" 
  | "compliance_officer" 
  | "chartered_accountant" 
  | "company_secretary" 
  | "relationship_manager" 
  | "client";

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  avatarUrl?: string;
  companyName?: string;
  gstNumber?: string;
  panNumber?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClientOrganization {
  id: string;
  name: string;
  constitution: "private_limited" | "llp" | "opc" | "sole_proprietorship" | "partnership" | "individual";
  cin?: string;
  pan: string;
  gstin?: string;
  registeredOffice: string;
  incorporationDate?: string;
  primaryContactId: string;
  assignedCAId?: string;
  assignedRMId?: string;
}
