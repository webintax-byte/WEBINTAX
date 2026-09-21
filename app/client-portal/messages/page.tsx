"use client";

import { useEffect, useState, useRef } from "react";
import {
  MessageSquare,
  Send,
  UserCheck,
  Clock,
  ShieldCheck,
  Search,
  RefreshCw,
  Sparkles,
  PhoneCall,
  FileText,
  AlertCircle,
  HelpCircle,
  Info,
} from "lucide-react";

interface ClientMessage {
  id: string;
  sender?: string;
  senderRole?: "CLIENT" | "STAFF" | "PARTNER";
  is_client?: boolean;
  subject?: string;
  message: string;
  is_read?: boolean;
  created_at: string;
}

export default function ClientMessagesPage() {
  const [messages, setMessages] = useState<ClientMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("ALL");
  const [newMessage, setNewMessage] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [successToast, setSuccessToast] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/client/messages");
      const data = await res.json();
      if (data.success && data.messages) {
        setMessages(data.messages);
      }
    } catch (err) {
      console.error("Failed to load messages", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      setSending(true);
      setErrorMessage("");
      const res = await fetch("/api/client/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: newSubject.trim() || "Client Direct Inquiry",
          message: newMessage.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMessages((prev) => [
          ...prev,
          data.message || {
            id: `msg-${Date.now()}`,
            sender: "You (TechCorp Solutions LLP)",
            senderRole: "CLIENT",
            is_client: true,
            subject: newSubject.trim() || "Client Direct Inquiry",
            message: newMessage.trim(),
            created_at: new Date().toISOString(),
          },
        ]);
        setNewMessage("");
        setNewSubject("");
        setSuccessToast("Message sent to your assigned CA Partner!");
        setTimeout(() => setSuccessToast(""), 4000);
      } else {
        setErrorMessage(data.error || "Failed to send message.");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error sending message";
      setErrorMessage(msg);
    } finally {
      setSending(false);
    }
  };

  const quickTopics = [
    "GST Filing & ITC Query",
    "TDS / 26AS Discrepancy",
    "Advance Tax Q4 Estimate",
    "ROC Compliance / MGT-7",
    "Urgent Document Assistance",
  ];

  const filteredMessages = messages.filter((m) => {
    const matchesSearch =
      m.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.subject && m.subject.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (m.sender && m.sender.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesSearch;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-6 sm:p-8 rounded-2xl text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs tracking-wider uppercase mb-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Direct Chartered Accountant Communication Thread
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">CA Advisory Messages</h1>
          <p className="text-slate-300 text-sm mt-1 max-w-2xl">
            Secure, end-to-end recorded communication channel with your assigned Senior Tax Partner & compliance associates.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <button
            onClick={fetchMessages}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl font-medium text-sm transition-all border border-slate-700"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Sync Messages
          </button>
          <a
            href="https://wa.me/919087632001?text=Hello%20WEBINTAX%20Team%2C%20I%20need%20urgent%20CA%20assistance%20for%20TechCorp%20Solutions."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-medium text-sm transition-all shadow-md hover:shadow-emerald-900/30"
          >
            <PhoneCall className="w-4 h-4" />
            Urgent WhatsApp Call
          </a>
        </div>
      </div>

      {/* Advisory Partner Badge & Confidentiality Assurance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl p-5 flex items-start gap-4">
          <div className="p-3 bg-emerald-600 text-white rounded-xl shadow-md">
            <UserCheck className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-base">
                Assigned Partner: Yusuf Ahmed A (Auditor | Co - Partner)
              </h3>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Active on Portal
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              Auditor & Co-Partner at WEBINTAX. Direct Line:{" "}
              <strong className="text-slate-900 dark:text-slate-100">+91 89036 23148</strong> • Email:{" "}
              <strong className="text-slate-900 dark:text-slate-100">Yusufahmed@webintax.com</strong> (09:00 AM – 07:30 PM IST).
            </p>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-start gap-3">
          <Info className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-medium text-slate-900 dark:text-slate-100 text-sm">Privileged & Confidential</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              All correspondences on this portal are protected by ICAI ethical codes and client confidentiality mandates.
            </p>
          </div>
        </div>
      </div>

      {/* Main Chat & Message Composer */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col min-h-[600px]">
        {/* Search & Quick Filter Bar */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-800/30">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search conversations, subjects, or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 text-xs text-slate-500">
            <span>Filter topics:</span>
            {["ALL", "GST", "ITR", "ROC"].map((t) => (
              <button
                key={t}
                onClick={() => setSelectedTopic(t)}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  selectedTopic === t
                    ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Message Thread List */}
        <div className="flex-1 p-6 space-y-6 overflow-y-auto bg-slate-50/30 dark:bg-slate-950/20 max-h-[520px]">
          {loading ? (
            <div className="py-20 text-center text-slate-400">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-emerald-500 mb-3" />
              <p className="text-sm">Retrieving verified client communications...</p>
            </div>
          ) : filteredMessages.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <MessageSquare className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
              <p className="font-semibold text-slate-700 dark:text-slate-300">No messages found</p>
              <p className="text-xs text-slate-400 mt-1">
                Post your first inquiry below to start a verified consultation thread.
              </p>
            </div>
          ) : (
            filteredMessages.map((msg) => {
              const isClientMsg =
                msg.is_client ||
                msg.senderRole === "CLIENT" ||
                (msg.sender && msg.sender.includes("Director"));

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isClientMsg ? "items-end" : "items-start"}`}
                >
                  <div className="flex items-center gap-2 mb-1.5 px-1">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {isClientMsg ? "You (TechCorp Solutions)" : msg.sender || "CA Advisory Team"}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        isClientMsg
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300"
                          : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                      }`}
                    >
                      {isClientMsg ? "CLIENT" : "VERIFIED CA PARTNER"}
                    </span>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(msg.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>

                  <div
                    className={`max-w-2xl rounded-2xl p-4 sm:p-5 shadow-sm border ${
                      isClientMsg
                        ? "bg-slate-900 text-white border-slate-800 rounded-tr-sm"
                        : "bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-700 rounded-tl-sm"
                    }`}
                  >
                    {msg.subject && (
                      <div
                        className={`text-xs font-bold uppercase tracking-wider mb-2 pb-1.5 border-b ${
                          isClientMsg
                            ? "text-emerald-400 border-slate-700"
                            : "text-emerald-600 dark:text-emerald-400 border-slate-100 dark:border-slate-700"
                        }`}
                      >
                        {msg.subject}
                      </div>
                    )}
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-6 py-2.5 bg-slate-100/70 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium shrink-0 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Quick Subject:
          </span>
          {quickTopics.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => setNewSubject(topic)}
              className="text-xs bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 px-3 py-1 rounded-full whitespace-nowrap transition-all shadow-2xs"
            >
              + {topic}
            </button>
          ))}
        </div>

        {/* Message Composer */}
        <form
          onSubmit={handleSendMessage}
          className="p-4 sm:p-6 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 space-y-3"
        >
          {successToast && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs rounded-xl flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              {successToast}
            </div>
          )}

          {errorMessage && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              {errorMessage}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-1">
              <input
                type="text"
                placeholder="Subject (e.g. GST Query)"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="sm:col-span-3 flex items-center gap-3">
              <textarea
                rows={2}
                placeholder="Type your statutory query, notice question, or request for your CA partner..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(e);
                  }
                }}
                className="flex-1 px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-900 dark:text-slate-100 resize-none"
              />
              <button
                type="submit"
                disabled={sending || !newMessage.trim()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-medium text-sm rounded-xl transition-all shadow-md disabled:cursor-not-allowed shrink-0"
              >
                {sending ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send</span>
                  </>
                )}
              </button>
            </div>
          </div>
          <p className="text-[11px] text-slate-400">
            Press <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded border border-slate-300 dark:border-slate-700">Enter</kbd> to send, or <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded border border-slate-300 dark:border-slate-700">Shift + Enter</kbd> for a new line. Internal CA audit notes are strictly isolated and not shared.
          </p>
        </form>
      </div>
    </div>
  );
}
