import { getAdminSupabaseClient } from "@/lib/supabase/admin";

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  display_order: number;
  is_active: boolean;
}

export interface RequiredDocumentItem {
  name: string;
  description: string;
  is_mandatory: boolean;
}

export interface ProcessStepItem {
  step: number;
  title: string;
  description: string;
}

export interface ServiceFaqItem {
  question: string;
  answer: string;
}

export interface ServiceRequirements {
  tagline?: string;
  who_needs_it?: string[];
  eligibility?: string[];
  benefits?: string[];
  required_documents?: RequiredDocumentItem[];
  process_steps?: ProcessStepItem[];
  pricing_text?: string;
  faqs?: ServiceFaqItem[];
  badge?: string;
}

export interface CatalogueService {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  short_description: string | null;
  full_description: string | null;
  base_price: number;
  govt_fee: number;
  turnaround_days: number;
  deliverables: string[];
  requirements: ServiceRequirements;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
  category?: ServiceCategory;
}

/**
 * Fetch all categories from Supabase PostgreSQL
 */
export async function getCategories(): Promise<ServiceCategory[]> {
  try {
    const supabase = getAdminSupabaseClient();
    const { data, error } = await supabase
      .from("service_categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error) {
      console.error("Error fetching service categories:", error);
      return [];
    }

    return data || [];
  } catch (err) {
    console.error("Failed to getCategories:", err);
    return [];
  }
}

/**
 * Fetch all services with category joined
 */
export async function getAllServices(options?: {
  activeOnly?: boolean;
  categorySlug?: string;
  categoryId?: string;
  search?: string;
}): Promise<CatalogueService[]> {
  try {
    const supabase = getAdminSupabaseClient();
    let query = supabase
      .from("services")
      .select("*, category:service_categories(*)");

    if (options?.activeOnly !== false) {
      query = query.eq("is_active", true);
    }

    if (options?.categoryId) {
      query = query.eq("category_id", options.categoryId);
    }

    if (options?.search) {
      query = query.ilike("name", `%${options.search}%`);
    }

    const { data, error } = await query.order("name", { ascending: true });

    if (error) {
      console.error("Error fetching services:", error);
      return [];
    }

    let services = (data as CatalogueService[]) || [];

    if (options?.categorySlug) {
      services = services.filter(
        (s) => s.category && s.category.slug === options.categorySlug
      );
    }

    return services;
  } catch (err) {
    console.error("Failed to getAllServices:", err);
    return [];
  }
}

/**
 * Fetch a single service by slug with its category
 */
export async function getServiceBySlug(slug: string): Promise<CatalogueService | null> {
  try {
    const supabase = getAdminSupabaseClient();
    const { data, error } = await supabase
      .from("services")
      .select("*, category:service_categories(*)")
      .eq("slug", slug)
      .maybeSingle();

    if (error) {
      console.error(`Error fetching service with slug "${slug}":`, error);
      return null;
    }

    return (data as CatalogueService) || null;
  } catch (err) {
    console.error(`Failed to getServiceBySlug("${slug}"):`, err);
    return null;
  }
}

/**
 * Fetch a single service by id
 */
export async function getServiceById(id: string): Promise<CatalogueService | null> {
  try {
    const supabase = getAdminSupabaseClient();
    const { data, error } = await supabase
      .from("services")
      .select("*, category:service_categories(*)")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error(`Error fetching service by ID "${id}":`, error);
      return null;
    }

    return (data as CatalogueService) || null;
  } catch (err) {
    console.error(`Failed to getServiceById("${id}"):`, err);
    return null;
  }
}

/**
 * Fetch related services in the same category
 */
export async function getRelatedServices(
  categoryId: string,
  currentSlug: string,
  limit = 4
): Promise<CatalogueService[]> {
  try {
    const supabase = getAdminSupabaseClient();
    const { data, error } = await supabase
      .from("services")
      .select("*, category:service_categories(*)")
      .eq("category_id", categoryId)
      .eq("is_active", true)
      .neq("slug", currentSlug)
      .limit(limit);

    if (error) {
      console.error("Error fetching related services:", error);
      return [];
    }

    return (data as CatalogueService[]) || [];
  } catch (err) {
    console.error("Failed to getRelatedServices:", err);
    return [];
  }
}

/**
 * Admin: Create a new service
 */
export async function createService(payload: {
  category_id: string;
  name: string;
  slug: string;
  short_description: string;
  full_description: string;
  base_price: number;
  govt_fee?: number;
  turnaround_days?: number;
  deliverables?: string[];
  requirements: ServiceRequirements;
  is_active?: boolean;
}) {
  const supabase = getAdminSupabaseClient();
  const { data, error } = await supabase
    .from("services")
    .insert({
      ...payload,
      govt_fee: payload.govt_fee ?? 0,
      turnaround_days: payload.turnaround_days ?? 5,
      deliverables: payload.deliverables ?? [],
      is_active: payload.is_active ?? true,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data as CatalogueService;
}

/**
 * Admin: Update service by ID
 */
export async function updateService(
  id: string,
  payload: Partial<{
    category_id: string;
    name: string;
    slug: string;
    short_description: string;
    full_description: string;
    base_price: number;
    govt_fee: number;
    turnaround_days: number;
    deliverables: string[];
    requirements: ServiceRequirements;
    is_active: boolean;
  }>
) {
  const supabase = getAdminSupabaseClient();
  const { data, error } = await supabase
    .from("services")
    .update({
      ...payload,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data as CatalogueService;
}

/**
 * Admin: Toggle service active status
 */
export async function toggleServiceActive(id: string, is_active: boolean) {
  const supabase = getAdminSupabaseClient();
  const { data, error } = await supabase
    .from("services")
    .update({ is_active, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data as CatalogueService;
}
