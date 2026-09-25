"use client";

import { useEffect, useState } from "react";
import {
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
  Eye,
  EyeOff,
  KeyRound,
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

  // Password Change State
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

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

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match. Please verify.");
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword, confirmPassword }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPasswordSuccess(data.message || "Password changed successfully! Your new password is now active.");
        setNewPassword("");
        setConfirmPassword("");
        setTimeout(() => setPasswordSuccess(null), 6000);
      } else {
        setPasswordError(data.error || "Failed to change password.");
      }
    } catch (err) {
      console.error("Error changing password:", err);
      setPasswordError("An unexpected error occurred while updating password.");
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-6 sm:p-8 rounded-2xl text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs tracking-wider uppercase mb-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Verified Statutory Client Entity Profile
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {profile?.legal_name || "Client Portal Account"}
          </h1>
          <p className="text-slate-300 text-sm mt-1 max-w-2xl">
            Constitution: <span className="text-white font-medium">{profile?.constitution || "Individual Taxpayer"}</span> • Status: <span className="text-emerald-400 font-medium">{profile?.status || "ACTIVE"}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-medium text-sm transition-all shadow-md hover:shadow-emerald-900/30 cursor-pointer"
          >
            <Edit3 className="w-4 h-4" />
            Edit Profile Details
          </button>
          <button
            onClick={fetchProfile}
            disabled={loading}
            className="p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl transition-all border border-slate-700 cursor-pointer"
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
            <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded ${
              profile?.pan
                ? "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60"
                : "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60"
            }`}>
              {profile?.pan ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
              {profile?.pan ? "VERIFIED" : "PENDING LINK"}
            </span>
          </div>
          <div className="text-lg font-mono font-bold text-slate-900 dark:text-slate-100 mt-2">
            {profile?.pan || "Not Linked"}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Income Tax Department record</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">GSTIN</span>
            <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded ${
              profile?.gstin
                ? "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60"
                : "text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800"
            }`}>
              {profile?.gstin ? <CheckCircle2 className="w-3 h-3" /> : null}
              {profile?.gstin ? "ACTIVE" : "NOT REGISTERED"}
            </span>
          </div>
          <div className="text-lg font-mono font-bold text-slate-900 dark:text-slate-100 mt-2">
            {profile?.gstin || "Not Registered"}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Goods & Services Tax Network</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">CIN / LLPIN</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded">
              MCA RECORD
            </span>
          </div>
          <div className="text-lg font-mono font-bold text-slate-900 dark:text-slate-100 mt-2">
            {profile?.cin || "Not Applicable"}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Ministry of Corporate Affairs</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">KYC Compliance</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded">
              VERIFIED
            </span>
          </div>
          <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-2">
            Account Active
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Client Vault Authenticated</p>
        </div>
      </div>

      {/* Security & Password Management Section (Client Portal) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 rounded-xl">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Client Vault Password & Security
              </h3>
              <p className="text-xs text-slate-500">
                Update your account password anytime to secure your tax filings and documents.
              </p>
            </div>
          </div>
          <span className="text-xs font-medium px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 rounded-lg flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" /> 256-Bit SSL Protected
          </span>
        </div>

        {passwordSuccess && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{passwordSuccess}</span>
          </div>
        )}

        {passwordError && (
          <div className="p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm rounded-xl flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <span>{passwordError}</span>
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              New Password *
            </label>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full px-3.5 py-2.5 pr-10 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Minimum 8 characters required</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Confirm New Password *
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full px-3.5 py-2.5 pr-10 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {confirmPassword && newPassword !== confirmPassword && (
              <p className="text-[11px] text-red-500 mt-1">Passwords do not match</p>
            )}
          </div>

          <div className="md:col-span-2 pt-2">
            <button
              type="submit"
              disabled={passwordLoading || !newPassword || newPassword !== confirmPassword}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium text-sm transition-all shadow-md cursor-pointer"
            >
              {passwordLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Updating Password...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Update Password</span>
                </>
              )}
            </button>
          </div>
        </form>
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
                {profile?.primary_contact_name || profile?.legal_name || "Client Member"}
              </p>
            </div>

            <div>
              <span className="text-xs text-slate-400 block mb-1">Official Email Address</span>
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <Mail className="w-4 h-4 text-slate-400" />
                <span>{profile?.primary_contact_email || "Not Provided"}</span>
              </div>
            </div>

            <div>
              <span className="text-xs text-slate-400 block mb-1">Direct Phone / WhatsApp</span>
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <Phone className="w-4 h-4 text-slate-400" />
                <span>{profile?.primary_contact_phone || "Not Provided"}</span>
              </div>
            </div>

            <div>
              <span className="text-xs text-slate-400 block mb-1">Designation</span>
              <p className="text-slate-700 dark:text-slate-300">
                {profile?.constitution ? `${profile.constitution} Authorized Representative` : "Authorized Client Representative"}
              </p>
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
                {profile?.registered_address || "Registered address not provided yet. Click 'Edit Profile Details' above to add."}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <span className="text-xs text-slate-400 block mb-1">City</span>
                <p className="font-medium text-slate-700 dark:text-slate-300">
                  {profile?.city || "-"}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-400 block mb-1">State</span>
                <p className="font-medium text-slate-700 dark:text-slate-300">
                  {profile?.state || "-"}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-400 block mb-1">Pincode</span>
                <p className="font-medium text-slate-700 dark:text-slate-300">
                  {profile?.pincode || "-"}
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

      {/* Advisory Team & Lock Notice */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base mb-4 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-600" />
            Assigned Advisory Team
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                Auditor & Co-Partner
              </span>
              <h4 className="font-bold text-slate-900 dark:text-slate-100 mt-1">Yusuf Ahmed A</h4>
              <p className="text-xs text-slate-500 mt-0.5">Auditor | Co - Partner</p>
              <p className="text-xs text-slate-400 mt-2">yusufahmed@webintax.com • +91 9345 632001</p>
            </div>

            <div className="p-4 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                Auditor & Co-Partner
              </span>
              <h4 className="font-bold text-slate-900 dark:text-slate-100 mt-1">Praveen Vijayan</h4>
              <p className="text-xs text-slate-500 mt-0.5">Auditor | Co - Partner</p>
              <p className="text-xs text-slate-400 mt-2">praveen@webintax.com • +91 96292 62608</p>
            </div>

            <div className="p-4 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                Tax Consultant
              </span>
              <h4 className="font-bold text-slate-900 dark:text-slate-100 mt-1">Aaqib Musthafa</h4>
              <p className="text-xs text-slate-500 mt-0.5">Auditor | Tax Associate</p>
              <p className="text-xs text-slate-400 mt-2">aaqib@webintax.com • +91 9345 632001</p>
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
              PAN and GSTIN are statutory identifiers linked to government tax portals (TRACES, GSTN, MCA21). Any legal entity change requires verified document submission through your advisory consultant.
            </p>
          </div>

          <a
            href="https://wa.me/919345632001?text=Hello%20WEBINTAX%20Team%2C%20I%20would%20like%20to%20request%20a%20statutory%20entity%20amendment."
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
