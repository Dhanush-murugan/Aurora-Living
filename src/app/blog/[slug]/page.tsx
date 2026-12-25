import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) notFound();

  return (
    <article className="max-w-3xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#5F5A52] hover:text-[#242424] mb-8"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Journal
      </Link>

      <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">
        {post.category} &nbsp;·&nbsp; {post.readTime}
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl mt-3 leading-[1.12] font-normal">
        {post.title}
      </h1>
      <p className="text-xs text-[#5F5A52] mt-4">
        By {post.author} &nbsp;·&nbsp; {formatDate(post.publishedAt)}
      </p>

      <div className="my-8 aspect-[16/10] border border-[#E2D9CA] overflow-hidden bg-white">
        <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
      </div>

      <div className="space-y-5 text-[16px] leading-[1.85] text-[#36332F]">
        {post.content.split("\n\n").map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
    </article>
  );
}
