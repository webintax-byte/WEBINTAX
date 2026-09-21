"use client";

import React, { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { ServiceForm } from "@/components/admin/service-form";
import { CatalogueService, ServiceCategory } from "@/lib/services/service-catalogue";
import { RefreshCw, CheckCircle2 } from "lucide-react";

interface EditServicePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EditServicePage({ params }: EditServicePageProps) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [service, setService] = useState<CatalogueService | null>(null);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [srvRes, listRes] = await Promise.all([
          fetch(`/api/admin/services/${resolvedParams.id}`),
          fetch("/api/admin/services"),
        ]);
        const srvJson = await srvRes.json();
        const listJson = await listRes.json();

        if (srvJson.success) {
          setService(srvJson.service);
        } else {
          setError(srvJson.error || "Service not found.");
        }

        if (listJson.success) {
          setCategories(listJson.categories || []);
        }
      } catch (err: any) {
        setError(err.message || "Failed to load service data.");
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [resolvedParams.id]);

  const handleUpdate = async (formData: any) => {
    setIsSaving(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/admin/services/${resolvedParams.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to update service.");
      }
      setSuccessMsg("Service updated successfully! Changes are live.");
      setService(json.service);
      setTimeout(() => {
        router.push("/admin/services");
      }, 1200);
    } catch (err: any) {
      setError(err.message || "Failed to update service.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 text-center text-slate-400">
        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-navy-900" />
        Loading service details from Supabase...
      </div>
    );
  }

  if (error && !service) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center space-y-4">
        <div className="p-4 rounded-xl bg-brand-red-50 border border-brand-red-200 text-brand-red-700 text-sm font-bold">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-brand-red-50 border border-brand-red-200 text-brand-red-700 text-xs font-bold">
          {error}
        </div>
      )}

      {service && (
        <ServiceForm
          initialData={service}
          categories={categories}
          isEdit={true}
          onSubmit={handleUpdate}
          isSaving={isSaving}
        />
      )}
    </div>
  );
}
