"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  Search,
  Plus,
  RefreshCw,
  Eye,
  Calendar,
  Tag,
  CheckCircle2,
  Clock,
  Archive,
  ArrowUpRight,
  FolderPlus,
  Sparkles,
  Globe,
  Image,
  UserCheck,
} from "lucide-react";

export default function AdminBlogCMSPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("ALL");

  // New Post Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [authorName, setAuthorName] = useState("Yusuf Ahmed A");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED" | "ARCHIVED">("PUBLISHED");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New Category Modal
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryDesc, setNewCategoryDesc] = useState("");

  const fetchPostsAndCategories = async () => {
    setLoading(true);
    try {
      const [postsRes, catRes] = await Promise.all([
        fetch("/api/admin/content/blog"),
        fetch("/api/admin/content/categories"),
      ]);

      const postsData = await postsRes.json();
      const catData = await catRes.json();

      setPosts(postsData.posts || []);
      setCategories(catData.categories || []);
      if (catData.categories?.length > 0 && !categoryId) {
        setCategoryId(catData.categories[0].id);
      }
    } catch (err) {
      console.error("Error loading blog data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPostsAndCategories();
  }, []);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slug) {
      setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
    }
    if (!seoTitle) {
      setSeoTitle(`${val} | WEBINTAX Tax Advisory`);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName) return;
    try {
      const res = await fetch("/api/admin/content/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCategoryName, description: newCategoryDesc }),
      });
      const data = await res.json();
      if (data.success) {
        setIsCategoryModalOpen(false);
        setNewCategoryName("");
        setNewCategoryDesc("");
        fetchPostsAndCategories();
      }
    } catch (e) {
      console.error("Error creating category:", e);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) {
      alert("Title and Content are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/content/blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          excerpt: excerpt || title,
          content,
          featured_image: featuredImage,
          category_id: categoryId,
          author: authorName,
          seo_title: seoTitle || title,
          seo_description: seoDescription || excerpt,
          status,
          published_at: status === "PUBLISHED" ? new Date().toISOString() : null,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        setTitle("");
        setSlug("");
        setExcerpt("");
        setContent("");
        setFeaturedImage("");
        setSeoTitle("");
        setSeoDescription("");
        fetchPostsAndCategories();
      } else {
        alert(data.error || "Failed to create post");
      }
    } catch (err) {
      console.error("Error creating post:", err);
      alert("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredPosts = posts.filter((p) => {
    const matchesSearch =
      (p.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.excerpt || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.author_name || p.author?.full_name || "").toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;
    const matchesCategory =
      selectedCategoryFilter === "ALL" ||
      p.category_id === selectedCategoryFilter ||
      p.category?.id === selectedCategoryFilter ||
      p.category?.name === selectedCategoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
              <FileText className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-navy-950 tracking-tight">
                  Tax Knowledge & Advisory CMS
                </h1>
                <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 text-[10px] font-bold uppercase">
                  {posts.length} Articles
                </span>
              </div>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Author, categorize, and publish official tax bulletins, GST guides, and MCA circular analyses.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={fetchPostsAndCategories}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh articles"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={() => setIsCategoryModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 text-xs font-bold transition-colors cursor-pointer"
          >
            <FolderPlus className="w-4 h-4 text-purple-600" />
            <span>Manage Categories</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Blog Article</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search articles by title, author, excerpt..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto text-xs">
          <select
            value={selectedCategoryFilter}
            onChange={(e) => setSelectedCategoryFilter(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 bg-white text-navy-950 font-bold focus:outline-hidden"
          >
            <option value="ALL">All Categories ({categories.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 bg-white text-navy-950 font-bold focus:outline-hidden"
          >
            <option value="ALL">All Statuses</option>
            <option value="PUBLISHED">Published Live</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
      </div>

      {/* Posts Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4">Article & Summary</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Author</th>
                <th className="py-3.5 px-4">Published Date</th>
                <th className="py-3.5 px-4">Readership</th>
                <th className="py-3.5 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-300" />
                    Loading practice articles...
                  </td>
                </tr>
              ) : filteredPosts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No articles match your active filter.
                  </td>
                </tr>
              ) : (
                filteredPosts.map((p) => {
                  const author = p.author_name || p.author?.full_name || "Yusuf Ahmed A";
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 max-w-sm">
                        <div className="font-extrabold text-navy-950 text-xs">{p.title}</div>
                        <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{p.excerpt}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">/{p.slug}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200">
                          <Tag className="w-2.5 h-2.5" />
                          {p.category?.name || "Direct Tax"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 font-bold">
                        <div className="flex items-center gap-1">
                          <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                          <span>{author}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {p.published_at ? new Date(p.published_at).toLocaleDateString("en-IN") : "Not Published"}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-600">
                        <div className="flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5 text-slate-400" />
                          <span>{p.view_count || 120} views</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {p.status === "PUBLISHED" ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            PUBLISHED
                          </span>
                        ) : p.status === "ARCHIVED" ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                            <Archive className="w-3 h-3" />
                            ARCHIVED
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                            <Clock className="w-3 h-3" />
                            DRAFT
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE ARTICLE MODAL (Full Specs) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 my-8">
            <h2 className="text-lg font-black text-navy-950 mb-1">Author Knowledge Article</h2>
            <p className="text-xs text-slate-500 mb-5">
              Draft comprehensive statutory analysis with SEO optimization and category tagging.
            </p>

            <form onSubmit={handleCreatePost} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Article Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Navigating Advance Tax Instalments for FY 2025-26"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">URL Slug</label>
                  <input
                    type="text"
                    placeholder="advance-tax-instalments-fy-2025-26"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-mono text-[11px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Author</label>
                  <select
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  >
                    <option value="Yusuf Ahmed A">Yusuf Ahmed A (Auditor & Partner)</option>
                    <option value="Praveen Vijayan">Praveen Vijayan (Auditor & Partner)</option>
                    <option value="Aaqib Musthafa CMA.,">Aaqib Musthafa CMA., (Partner)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Publication Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-bold"
                  >
                    <option value="PUBLISHED">PUBLISHED (Live)</option>
                    <option value="DRAFT">DRAFT (Internal)</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Summary / Excerpt</label>
                <textarea
                  rows={2}
                  placeholder="Key summary for Google search snippet and social sharing..."
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Full Article Body (HTML / Markdown) *</label>
                <textarea
                  rows={6}
                  required
                  placeholder="Detailed statutory analysis, section citations, procedural instructions..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium font-mono text-xs"
                />
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <p className="text-[11px] font-extrabold text-navy-950 uppercase tracking-wider flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-blue-600" />
                  Search Engine Optimization (SEO Metadata)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 mb-1 text-[11px]">SEO Title Tag</label>
                    <input
                      type="text"
                      placeholder="Title for search engine results..."
                      value={seoTitle}
                      onChange={(e) => setSeoTitle(e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-200 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1 text-[11px]">SEO Meta Description</label>
                    <input
                      type="text"
                      placeholder="Search snippet description (under 160 chars)..."
                      value={seoDescription}
                      onChange={(e) => setSeoDescription(e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-200 text-xs font-medium"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Publishing..." : "Save & Publish Article"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE CATEGORY MODAL */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h2 className="text-lg font-black text-navy-950 mb-1">Add Knowledge Category</h2>
            <p className="text-xs text-slate-500 mb-4">
              Organize practice articles into regulatory specializations.
            </p>

            <form onSubmit={handleCreateCategory} className="space-y-3.5 text-xs font-semibold">
              <div>
                <label className="block text-slate-600 mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. International Tax & DTAA"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Cross-border remittances, Section 195 TDS, Form 15CA/CB..."
                  value={newCategoryDesc}
                  onChange={(e) => setNewCategoryDesc(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold transition-colors cursor-pointer"
                >
                  Create Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
