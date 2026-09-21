"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ServiceForm } from "@/components/admin/service-form";
import { ServiceCategory } from "@/lib/services/service-catalogue";
import { RefreshCw } from "lucide-react";

export default function NewServicePage() {
  const router = useRouter();
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch("/api/admin/services");
        const json = await res.json();
        if (json.success) {
          setCategories(json.categories || []);
        }
      } catch (err) {
        console.error("Failed to load categories:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadCategories();
  }, []);

  const handleCreate = async (formData: any) => {
    setIsSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to create service.");
      }
      router.push("/admin/services");
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 text-center text-slate-400">
        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-navy-900" />
        Loading service categories...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {error && (
        <div className="p-4 rounded-xl bg-brand-red-50 border border-brand-red-200 text-brand-red-700 text-xs font-bold">
          {error}
        </div>
      )}
      <ServiceForm
        categories={categories}
        onSubmit={handleCreate}
        isSaving={isSaving}
      />
    </div>
  );
}
