import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ orderBy: { publishedAt: "desc" } });

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      <div className="border-b border-[#E2D9CA] pb-8 mb-12 max-w-2xl">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">
          The Aurora Journal
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl mt-2 font-normal">Articles & Stories</h1>
        <p className="mt-3 text-sm sm:text-base text-[#5F5A52]">
          Notes on warm minimalist architecture, natural materials, ambient lighting, and calm daily rituals.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/blog/${post.slug}`}
            className="group bg-white border border-[#E2D9CA] flex flex-col overflow-hidden"
          >
            <div className="aspect-[16/10] overflow-hidden bg-[#ECE5D8]">
              <img
                src={post.coverImage}
                alt={post.title}
                className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
              />
            </div>
            <div className="p-7 flex-1 flex flex-col justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#9B7F4A]">
                  {post.category} &nbsp;·&nbsp; {post.readTime}
                </p>
                <h2 className="font-serif text-3xl mt-2 group-hover:text-[#9B7F4A] transition-colors leading-snug">
                  {post.title}
                </h2>
                <p className="mt-3 text-sm text-[#5F5A52] leading-relaxed">{post.excerpt}</p>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-[#E2D9CA] text-xs text-[#5F5A52]">
                <span>{formatDate(post.publishedAt)}</span>
                <span className="inline-flex items-center gap-1.5 text-[#242424] uppercase tracking-[0.18em] text-[10px]">
                  Read story <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
