import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { BLOG_POSTS } from "@/lib/constants/blog-data";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Button } from "@/components/ui/button";
import {
  Clock,
  Calendar,
  CheckCircle2,
} from "lucide-react";

interface BlogPostProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: BlogPostProps): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) {
    return { title: "Article Not Found — WEBINTAX" };
  }

  return {
    title: `${post.title} — WEBINTAX Insights`,
    description: post.summary,
  };
}

export default async function BlogPostPage({ params }: BlogPostProps) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  const related = BLOG_POSTS.filter((p) => p.slug !== slug).slice(0, 2);

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: "Blog", href: "/blog" },
            { label: post.title },
          ]}
        />

        {/* Article Header */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-12 my-6 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="px-3 py-1 rounded-full bg-navy-50 text-navy-900 border border-navy-200 font-bold uppercase text-[10px]">
              {post.category}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {post.publishedDate}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {post.readTime}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-navy-950 tracking-tight leading-snug">
            {post.title}
          </h1>

          {/* Author Card */}
          <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-navy-900 text-white font-bold flex items-center justify-center text-sm">
              {post.author.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
            </div>
            <div>
              <span className="text-xs font-bold text-navy-950 block">{post.author.name}</span>
              <span className="text-[11px] text-slate-500 block">{post.author.role}</span>
            </div>
          </div>
        </div>

        {/* Key Takeaways Box */}
        {post.keyTakeaways && post.keyTakeaways.length > 0 && (
          <div className="bg-navy-950 text-white rounded-2xl p-6 sm:p-8 mb-8 shadow-md space-y-3">
            <div className="flex items-center gap-2 text-brand-green-400 text-xs font-bold uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4" />
              <span>Executive Summary & Key Takeaways</span>
            </div>
            <div className="space-y-2 pt-1">
              {post.keyTakeaways.map((point, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-brand-green-400 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Article Body */}
        <article className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-12 mb-12 shadow-sm space-y-6 text-charcoal-800 text-sm sm:text-base leading-relaxed">
          {post.content.map((paragraph, pIdx) => (
            <p key={pIdx} className="leading-relaxed">
              {paragraph}
            </p>
          ))}

          {/* Tags */}
          <div className="pt-8 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Tags:</span>
            {post.tags.map((tag, tIdx) => (
              <span
                key={tIdx}
                className="text-xs text-charcoal-600 bg-slate-100 px-3 py-1 rounded-md"
              >
                #{tag}
              </span>
            ))}
          </div>
        </article>

        {/* Direct Consultation CTA Card */}
        <div className="p-8 rounded-2xl bg-gradient-to-r from-navy-950 to-navy-900 text-white flex flex-col sm:flex-row items-center justify-between gap-6 mb-12 shadow-xl">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-xl font-bold">Have Questions on this Tax Amendment?</h3>
            <p className="text-xs text-slate-300 max-w-md">
              Speak directly with {post.author.name} or our compliance desk for customized advice on your corporate accounts.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link href="/book-consultation">
              <Button variant="primary-red" size="md" className="font-bold shadow-md">
                Book Consultation
              </Button>
            </Link>
          </div>
        </div>

        {/* Related Articles */}
        {related.length > 0 && (
          <div className="space-y-4 pb-16">
            <h3 className="text-lg font-bold text-navy-950">Related Tax Guides</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/blog/${rel.slug}`}
                  className="p-5 rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all space-y-2"
                >
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-navy-50 text-navy-900 border border-navy-200">
                    {rel.category}
                  </span>
                  <h4 className="text-sm font-bold text-navy-950 line-clamp-2">{rel.title}</h4>
                  <p className="text-xs text-charcoal-600 line-clamp-2">{rel.summary}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
