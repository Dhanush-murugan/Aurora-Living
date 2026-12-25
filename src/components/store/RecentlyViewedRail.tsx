"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR } from "@/lib/pricing";

export function RecentlyViewedRail({ excludeId }: { excludeId?: string }) {
  const { recentlyViewed } = useStore();
  const items = recentlyViewed.filter((item) => item.id !== excludeId).slice(0, 4);

  if (items.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 border-t border-[#E2D9CA]">
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#5F5A52]">
            Continue Exploring
          </p>
          <h2 className="font-serif text-3xl mt-1.5 font-normal">Recently Viewed</h2>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {items.map((item) => (
          <Link key={item.id} href={`/product/${item.slug}`} className="group">
            <div className="aspect-[3/4] bg-white border border-[#E2D9CA] overflow-hidden">
              <img
                src={item.imageUrl}
                alt={item.name}
                className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
              />
            </div>
            <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-[#5F5A52]">
              {item.categoryName}
            </p>
            <p className="font-serif text-lg mt-0.5 group-hover:text-[#9B7F4A] transition-colors line-clamp-1">
              {item.name}
            </p>
            <p className="text-xs text-[#242424] mt-0.5 tabular-nums">{formatINR(item.price)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
