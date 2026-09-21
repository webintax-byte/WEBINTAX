"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Building2,
  Users,
  Briefcase,
  FileCheck,
  CreditCard,
  CheckSquare,
  Calendar,
  ArrowRight,
  Sparkles,
  X,
  CornerDownLeft,
  Loader2,
  Clock,
  ExternalLink,
} from "lucide-react";
import {
  SearchEntityType,
  GlobalSearchResultItem,
  GlobalSearchResponse,
} from "@/lib/services/search.service";

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES: { id: string; label: string; type: SearchEntityType | "ALL"; icon: any }[] = [
  { id: "ALL", label: "All Items", type: "ALL", icon: Sparkles },
  { id: "CLIENT", label: "Clients", type: "CLIENT", icon: Building2 },
  { id: "LEAD", label: "Leads", type: "LEAD", icon: Users },
  { id: "SERVICE", label: "Services", type: "SERVICE", icon: Briefcase },
  { id: "DOCUMENT", label: "Documents", type: "DOCUMENT", icon: FileCheck },
  { id: "INVOICE", label: "Invoices", type: "INVOICE", icon: CreditCard },
  { id: "TASK", label: "Tasks", type: "TASK", icon: CheckSquare },
  { id: "APPOINTMENT", label: "Appointments", type: "APPOINTMENT", icon: Calendar },
];

export function GlobalSearchModal({ isOpen, onClose }: GlobalSearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [results, setResults] = useState<GlobalSearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    } else {
      setQuery("");
      setResults([]);
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Debounced search query
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query.trim())}&type=${activeCategory}`
        );
        const data = await res.json();
        if (data.success) {
          setResults(data.allResults || []);
          setSelectedIndex(0);
        }
      } catch (err) {
        console.error("Search error:", err);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query, activeCategory]);

  const handleSelectResult = useCallback(
    (item: GlobalSearchResultItem) => {
      onClose();
      router.push(item.url);
    },
    [onClose, router]
  );

  // Keyboard navigation (Escape, Arrow Up/Down, Enter)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
      } else if (e.key === "Enter" && results.length > 0) {
        e.preventDefault();
        const selected = results[selectedIndex];
        if (selected) {
          handleSelectResult(selected);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, results, selectedIndex, onClose, handleSelectResult]);

  if (!isOpen) return null;

  const getEntityIcon = (type: SearchEntityType) => {
    switch (type) {
      case "CLIENT":
        return <Building2 className="w-4 h-4 text-purple-600" />;
      case "LEAD":
        return <Users className="w-4 h-4 text-blue-600" />;
      case "SERVICE":
        return <Briefcase className="w-4 h-4 text-emerald-600" />;
      case "DOCUMENT":
        return <FileCheck className="w-4 h-4 text-teal-600" />;
      case "INVOICE":
        return <CreditCard className="w-4 h-4 text-amber-600" />;
      case "TASK":
        return <CheckSquare className="w-4 h-4 text-blue-600" />;
      case "APPOINTMENT":
        return <Calendar className="w-4 h-4 text-rose-600" />;
      default:
        return <Search className="w-4 h-4 text-slate-400" />;
    }
  };

  const getBadgeStyle = (variant: string) => {
    switch (variant) {
      case "emerald":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "purple":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "amber":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "rose":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "blue":
        return "bg-blue-50 text-blue-700 border-blue-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-4 animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-200 gap-3 bg-slate-50/50">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search clients, leads, services, documents, invoices, tasks, appointments..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full text-sm font-semibold bg-transparent text-navy-950 placeholder-slate-400 focus:outline-hidden"
          />
          {loading && <Loader2 className="w-4 h-4 text-brand-red-600 animate-spin shrink-0" />}
          {query && !loading && (
            <button
              onClick={() => setQuery("")}
              className="p-1 text-slate-400 hover:text-navy-950 rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white text-slate-500 border border-slate-200 shadow-2xs">
            ESC
          </kbd>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 px-4 py-2 border-b border-slate-100 overflow-x-auto no-scrollbar bg-white">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? "bg-navy-950 text-white shadow-2xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-navy-950"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Results Area */}
        <div
          ref={resultsContainerRef}
          className="flex-1 overflow-y-auto p-2 space-y-1 divide-y divide-slate-50 min-h-[220px]"
        >
          {query.trim().length === 0 ? (
            <div className="py-12 px-6 text-center text-slate-400 space-y-2">
              <Sparkles className="w-8 h-8 mx-auto text-slate-300" />
              <p className="text-xs font-bold text-slate-600">Quick Global Search</p>
              <p className="text-[11px] max-w-sm mx-auto text-slate-400">
                Type client legal name, GSTIN, PAN, invoice number, lead name, or document title to search across WEBINTAX.
              </p>
            </div>
          ) : loading && results.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-300" />
              <p className="text-xs">Searching practice database...</p>
            </div>
          ) : results.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-1">
              <p className="text-xs font-bold text-slate-600">No results found</p>
              <p className="text-[11px] text-slate-400">
                No matching records for &quot;{query}&quot; in {activeCategory === "ALL" ? "any category" : activeCategory}.
              </p>
            </div>
          ) : (
            results.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={`${item.type}-${item.id}`}
                  onClick={() => handleSelectResult(item)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`flex items-center justify-between p-3 rounded-xl transition-all cursor-pointer ${
                    isSelected ? "bg-navy-50 border border-navy-200/60 shadow-2xs" : "hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-2xs shrink-0">
                      {getEntityIcon(item.type)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-navy-950 truncate">{item.title}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase border ${getBadgeStyle(
                            item.badge.variant
                          )}`}
                        >
                          {item.badge.label}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">
                      {item.type}
                    </span>
                    {isSelected ? (
                      <div className="flex items-center gap-1 text-[10px] font-bold text-navy-950 bg-white px-2 py-1 rounded-lg border border-slate-200 shadow-2xs">
                        <span>Open</span>
                        <CornerDownLeft className="w-3 h-3 text-navy-950" />
                      </div>
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-white border border-slate-200">↑</kbd>
              <kbd className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-white border border-slate-200">↓</kbd>
              <span>Navigate</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-white border border-slate-200">↵</kbd>
              <span>Select</span>
            </span>
          </div>

          <div className="font-bold text-navy-950 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>7 Entities Indexed</span>
          </div>
        </div>
      </div>
    </div>
  );
}
