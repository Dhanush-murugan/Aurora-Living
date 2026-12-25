import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  });

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      <div className="border-b border-[#E2D9CA] pb-8 mb-12 max-w-2xl">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">
          Seven Curated Worlds
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl mt-2 font-normal">Product Categories</h1>
        <p className="mt-3 text-sm sm:text-base text-[#5F5A52] leading-relaxed">
          From solid white oak furniture to hand-thrown stoneware and Belgian linen—every piece harmonizes around our calm natural palette.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/categories/${cat.slug}`}
            className="group bg-white border border-[#E2D9CA] flex flex-col overflow-hidden"
          >
            <div className="aspect-[4/3] overflow-hidden bg-[#ECE5D8]">
              <img
                src={cat.imageUrl}
                alt={cat.name}
                className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#9B7F4A]">
                  {cat._count.products} pieces
                </p>
                <h2 className="font-serif text-2xl mt-1 group-hover:text-[#9B7F4A] transition-colors">
                  {cat.name}
                </h2>
                <p className="mt-2 text-sm text-[#5F5A52] leading-relaxed">{cat.description}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#242424]">
                Browse category <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
