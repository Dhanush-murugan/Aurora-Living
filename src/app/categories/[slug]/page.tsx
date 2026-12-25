import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/store/ProductCard";

export const dynamic = "force-dynamic";

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      products: {
        where: { isActive: true },
        orderBy: { soldCount: "desc" },
        include: {
          category: { select: { name: true, slug: true } },
          images: { orderBy: { sortOrder: "asc" } },
          variants: { orderBy: { price: "asc" } },
        },
      },
    },
  });

  if (!category) notFound();

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      <Link
        href="/categories"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#5F5A52] hover:text-[#242424] mb-8"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> All Categories
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-b border-[#E2D9CA] pb-12 mb-12">
        <div className="lg:col-span-7">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">
            Aurora Living Category
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl mt-2 font-normal">{category.name}</h1>
          <p className="mt-4 text-sm sm:text-base text-[#5F5A52] max-w-xl leading-relaxed">
            {category.description}
          </p>
        </div>
        <div className="lg:col-span-5">
          <div className="aspect-[16/10] overflow-hidden border border-[#E2D9CA]">
            <img
              src={category.imageUrl}
              alt={category.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {category.products.length === 0 ? (
        <p className="text-sm text-[#5F5A52] py-12 text-center">
          No pieces are currently available in this category.
        </p>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {category.products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
