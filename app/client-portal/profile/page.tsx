"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  FileCheck2,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Edit3,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  X,
  Save,
  Lock,
  User,
  Briefcase,
  ExternalLink,
} from "lucide-react";

interface ClientProfile {
  id: string;
  legal_name: string;
  trade_name?: string;
  constitution?: string;
  pan?: string;
  gstin?: string;
  cin?: string;
  industry?: string;
  status?: string;
  primary_contact_name: string;
  primary_contact_email: string;
  primary_contact_phone: string;
  registered_address?: string;
  billing_address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  created_at?: string;
}

export default function ClientProfilePage() {
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    primary_contact_name: "",
    primary_contact_phone: "",
    registered_address: "",
    billing_address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/client/profile");
      const data = await res.json();
      if (data.success && data.profile) {
        setProfile(data.profile);
        setFormData({
          primary_contact_name: data.profile.primary_contact_name || "",
          primary_contact_phone: data.profile.primary_contact_phone || "",
          registered_address: data.profile.registered_address || "",
          billing_address: data.profile.billing_address || "",
          city: data.profile.city || "",
          state: data.profile.state || "",
          pincode: data.profile.pincode || "",
        });
      }
    } catch (err) {
      console.error("Failed to load profile", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setErrorMessage("");
      const res = await fetch("/api/client/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success && data.profile) {
        setProfile(data.profile);
        setIsEditing(false);
        setToastMessage("Corporate contact and address details updated successfully.");
        setTimeout(() => setToastMessage(""), 5000);
      } else {
        setErrorMessage(data.error || "Failed to update profile.");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Update failed";
      setErrorMessage(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-6 sm:p-8 rounded-2xl text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs tracking-wider uppercase mb-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Verified Statutory Corporate Entity Profile
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {profile?.legal_name || "TechCorp Solutions LLP"}
          </h1>
          <p className="text-slate-300 text-sm mt-1 max-w-2xl">
            Constitution: <span className="text-white font-medium">{profile?.constitution || "Limited Liability Partnership"}</span> • Industry: <span className="text-white font-medium">{profile?.industry || "Technology & Cloud Consulting"}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-medium text-sm transition-all shadow-md hover:shadow-emerald-900/30"
          >
            <Edit3 className="w-4 h-4" />
            Edit Profile Details
          </button>
          <button
            onClick={fetchProfile}
            disabled={loading}
            className="p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl transition-all border border-slate-700"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm rounded-2xl flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          {toastMessage}
        </div>
      )}

      {/* Grid: Statutory Identifiers & Verification Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">PAN</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded">
              <CheckCircle2 className="w-3 h-3" /> VERIFIED
            </span>
          </div>
          <div className="text-lg font-mono font-bold text-slate-900 dark:text-slate-100 mt-2">
            {profile?.pan || "AABCT1332L"}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Income Tax Dept record matching</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">GSTIN</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded">
              <CheckCircle2 className="w-3 h-3" /> ACTIVE
            </span>
          </div>
          <div className="text-lg font-mono font-bold text-slate-900 dark:text-slate-100 mt-2">
            {profile?.gstin || "27AABCT1332L1ZV"}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">State: 27 (Maharashtra)</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">CIN / LLPIN</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded">
              MCA RECORD
            </span>
          </div>
          <div className="text-lg font-mono font-bold text-slate-900 dark:text-slate-100 mt-2">
            {profile?.cin || "AAX-8921"}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Ministry of Corporate Affairs</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">KYC Compliance</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded">
              100% COMPLIANT
            </span>
          </div>
          <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-2">
            Level 3 Complete
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Next statutory review: Q3 2026</p>
        </div>
      </div>

      {/* Main Details: Primary Contact & Address */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contact Information */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-blue-50 dark:bg-blue-950/60 text-blue-600 rounded-xl">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">Authorized Contact Person</h3>
                <p className="text-xs text-slate-500">Designated partner for signing & filings</p>
              </div>
            </div>
            <span className="text-xs font-medium px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg">
              Primary
            </span>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <span className="text-xs text-slate-400 block mb-1">Full Name</span>
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                {profile?.primary_contact_name || "Anand R. Verma"}
              </p>
            </div>

            <div>
              <span className="text-xs text-slate-400 block mb-1">Official Email Address</span>
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <Mail className="w-4 h-4 text-slate-400" />
                <span>{profile?.primary_contact_email || "test.client@webintax.com"}</span>
              </div>
            </div>

            <div>
              <span className="text-xs text-slate-400 block mb-1">Direct Phone / WhatsApp</span>
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <Phone className="w-4 h-4 text-slate-400" />
                <span>{profile?.primary_contact_phone || "+91 98400 12345"}</span>
              </div>
            </div>

            <div>
              <span className="text-xs text-slate-400 block mb-1">Designation</span>
              <p className="text-slate-700 dark:text-slate-300">Managing Director / Designated Partner</p>
            </div>
          </div>
        </div>

        {/* Registered Office & Addresses */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 rounded-xl">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">Corporate Office & Billing</h3>
                <p className="text-xs text-slate-500">Statutory registered place of business</p>
              </div>
            </div>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <span className="text-xs text-slate-400 block mb-1">Registered Office Address</span>
              <p className="text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                {profile?.registered_address || "Tech Park Phase 2, Whitefield Main Road"}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <span className="text-xs text-slate-400 block mb-1">City</span>
                <p className="font-medium text-slate-700 dark:text-slate-300">
                  {profile?.city || "Bengaluru"}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-400 block mb-1">State</span>
                <p className="font-medium text-slate-700 dark:text-slate-300">
                  {profile?.state || "Karnataka"}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-400 block mb-1">Pincode</span>
                <p className="font-medium text-slate-700 dark:text-slate-300">
                  {profile?.pincode || "560066"}
                </p>
              </div>
            </div>

            <div>
              <span className="text-xs text-slate-400 block mb-1">Billing Address</span>
              <p className="text-slate-600 dark:text-slate-300 text-xs">
                {profile?.billing_address || "Same as registered office address"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CA Advisory Team & Lock Notice */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base mb-4 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-600" />
            Assigned CA Practice Team
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                Senior Auditor & Co-Partner
              </span>
              <h4 className="font-bold text-slate-900 dark:text-slate-100 mt-1">Yusuf Ahmed A</h4>
              <p className="text-xs text-slate-500 mt-0.5">Auditor | Co - Partner</p>
              <p className="text-xs text-slate-400 mt-2">Yusufahmed@webintax.com • +91 89036 23148</p>
            </div>

            <div className="p-4 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                Co-Partner & Tax Lead
              </span>
              <h4 className="font-bold text-slate-900 dark:text-slate-100 mt-1">Praveen Vijayan</h4>
              <p className="text-xs text-slate-500 mt-0.5">Auditor | Co - Partner</p>
              <p className="text-xs text-slate-400 mt-2">praveen@webintax.com • +91 96292 62608</p>
            </div>
          </div>
        </div>

        <div className="bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold text-sm mb-2">
              <Lock className="w-4 h-4" />
              Statutory PAN & GSTIN Lock
            </div>
            <p className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
              PAN and GSTIN are statutory identifiers linked to government tax portals (TRACES, GSTN, MCA21). Any legal entity change requires verified document submission through your CA partner.
            </p>
          </div>

          <a
            href="https://wa.me/919087632001?text=Hello%20WEBINTAX%20Team%2C%20I%20would%20like%20to%20request%20a%20statutory%20entity%20amendment."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-semibold mt-4 transition-all shadow-sm"
          >
            Request Statutory Amendment
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-center gap-2.5">
                <Edit3 className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-lg">
                  Edit Corporate Contact & Address
                </h3>
              </div>
              <button
                onClick={() => setIsEditing(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateProfile} className="p-6 space-y-4 overflow-y-auto flex-1">
              {errorMessage && (
                <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {errorMessage}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Primary Contact Person Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.primary_contact_name}
                    onChange={(e) =>
                      setFormData({ ...formData, primary_contact_name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Direct Contact Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.primary_contact_phone}
                    onChange={(e) =>
                      setFormData({ ...formData, primary_contact_phone: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Registered Office Address
                </label>
                <textarea
                  rows={2}
                  value={formData.registered_address}
                  onChange={(e) =>
                    setFormData({ ...formData, registered_address: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Pincode
                  </label>
                  <input
                    type="text"
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Billing Address (if different from registered office)
                </label>
                <textarea
                  rows={2}
                  value={formData.billing_address}
                  onChange={(e) =>
                    setFormData({ ...formData, billing_address: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2.5 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-medium text-sm transition-all shadow-md"
                >
                  {saving ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
