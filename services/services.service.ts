import { ServiceCategory, ServiceItem } from "@/types/services";
import { ALL_SERVICES } from "@/lib/constants/services-data";

export interface IServicesService {
  getAllServices(): Promise<ServiceItem[]>;
  getServicesByCategory(category: ServiceCategory): Promise<ServiceItem[]>;
  getServiceBySlug(slug: string): Promise<ServiceItem | null>;
  searchServices(query: string): Promise<ServiceItem[]>;
}

export class ServicesService implements IServicesService {
  async getAllServices(): Promise<ServiceItem[]> {
    return ALL_SERVICES.filter((s) => s.isActive);
  }

  async getServicesByCategory(category: ServiceCategory): Promise<ServiceItem[]> {
    return ALL_SERVICES.filter((s) => s.category === category && s.isActive);
  }

  async getServiceBySlug(slug: string): Promise<ServiceItem | null> {
    const service = ALL_SERVICES.find((s) => s.slug === slug && s.isActive);
    return service || null;
  }

  async searchServices(query: string): Promise<ServiceItem[]> {
    const q = query.toLowerCase().trim();
    if (!q) return ALL_SERVICES;
    return ALL_SERVICES.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.shortDescription.toLowerCase().includes(q) ||
        s.overview.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }
}

export const servicesService = new ServicesService();
