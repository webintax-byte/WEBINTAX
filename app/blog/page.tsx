import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BLOG_POSTS } from "@/lib/constants/blog-data";
import { Clock, ArrowRight, User } from "lucide-react";

export const metadata: Metadata = {
  title: "Tax, GST & Corporate Law Blog — WEBINTAX Insights",
  description:
    "In-depth analysis, circular updates, and practical compliance guides written by professional tax consultants and business compliance specialists.",
};

export default function BlogIndexPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Blog & Tax Insights" }]} />

        {/* Page Header */}
        <div className="py-10 text-center max-w-3xl mx-auto space-y-4">
          <Badge variant="navy" size="md">
            Expert Perspectives & Tax Circulars
          </Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-navy-950 tracking-tight">
            Tax, Regulatory & Business Insights
          </h1>
          <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed">
            Clear, actionable regulatory and tax commentary prepared by professional tax consultants and compliance specialists.
          </p>
        </div>

        {/* Featured Post (Hero) */}
        {BLOG_POSTS.length > 0 && (
          <div className="mb-12">
            <Link
              href={`/blog/${BLOG_POSTS[0].slug}`}
              className="group block bg-navy-950 text-white rounded-3xl p-8 sm:p-12 shadow-xl hover:shadow-2xl transition-all"
            >
              <div className="max-w-3xl space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                  <span className="px-2.5 py-1 rounded-full bg-brand-red-600 text-white uppercase text-[10px]">
                    Featured Guide
                  </span>
                  <span>{BLOG_POSTS[0].category}</span>
                  <span>•</span>
                  <span>{BLOG_POSTS[0].readTime}</span>
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight group-hover:text-brand-red-400 transition-colors">
                  {BLOG_POSTS[0].title}
                </h2>

                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {BLOG_POSTS[0].summary}
                </p>

                <div className="pt-4 flex items-center justify-between border-t border-navy-800 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-brand-green-400" />
                    <span>By {BLOG_POSTS[0].author.name} ({BLOG_POSTS[0].author.role})</span>
                  </div>
                  <span className="font-bold text-brand-red-400 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                    Read Full Blueprint <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </Link>
          </div>
        )}

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-16">
          {BLOG_POSTS.slice(1).map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-slate-300 transition-all p-6 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="px-2 py-0.5 rounded bg-navy-50 text-navy-900 border border-navy-200">
                    {post.category}
                  </span>
                  <span className="text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {post.readTime}
                  </span>
                </div>

                <h3 className="text-base font-bold text-navy-950 group-hover:text-brand-red-600 transition-colors leading-snug">
                  {post.title}
                </h3>

                <p className="text-xs text-charcoal-600 line-clamp-3 leading-relaxed">
                  {post.summary}
                </p>

                <div className="flex flex-wrap gap-1 pt-1">
                  {post.tags.map((tag, tIdx) => (
                    <span
                      key={tIdx}
                      className="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>{post.publishedDate}</span>
                <span className="font-bold text-brand-red-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                  Read More <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Advisory Callout */}
        <div className="p-8 rounded-3xl bg-navy-950 text-white flex flex-col sm:flex-row items-center justify-between gap-6 mb-16 shadow-xl">
          <div className="space-y-2 text-center sm:text-left">
            <h3 className="text-2xl font-bold">Need Advice on a Specific Tax Circular or Notice?</h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Our tax litigation and corporate secretarial teams review complex legal positions and draft formal opinions.
            </p>
          </div>
          <Link href="/book-consultation">
            <Button variant="primary-red" size="lg" className="font-bold shrink-0 shadow-md">
              Book Tax Consultation
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
