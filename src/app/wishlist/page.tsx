"use client";

import React from "react";
import Link from "next/link";
import { Heart, Trash2, ShoppingBag } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR } from "@/lib/pricing";

export default function WishlistPage() {
  const { wishlist, removeFromWishlist, moveWishlistToCart } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 min-h-[65vh]">
      <div className="border-b border-[#E2D9CA] pb-8 mb-10">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">Saved Curation</p>
        <h1 className="font-serif text-4xl sm:text-5xl mt-2 font-normal">
          Wishlist ({wishlist.length})
        </h1>
      </div>

      {wishlist.length === 0 ? (
        <div className="bg-white border border-[#E2D9CA] p-16 text-center max-w-xl mx-auto">
          <Heart className="w-10 h-10 text-[#D8C7AE] mx-auto mb-4 stroke-[1.2]" />
          <h2 className="font-serif text-3xl">Your wishlist is empty</h2>
          <p className="mt-2 text-sm text-[#5F5A52]">
            Save furniture, lighting, and decor pieces to revisit anytime or move straight to your bag.
          </p>
          <Link
            href="/shop"
            className="inline-block mt-7 px-8 py-3.5 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.2em]"
          >
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {wishlist.map((item) => (
            <div key={item.productId} className="bg-white border border-[#E2D9CA] flex flex-col">
              <Link href={`/product/${item.slug}`} className="aspect-[3/4] overflow-hidden block">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full h-full object-cover hover:scale-[1.04] transition-transform duration-500"
                />
              </Link>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#5F5A52]">
                    {item.categoryName}
                  </p>
                  <Link
                    href={`/product/${item.slug}`}
                    className="font-serif text-xl mt-1 block hover:text-[#9B7F4A]"
                  >
                    {item.name}
                  </Link>
                  <p className="text-sm font-medium mt-1 tabular-nums">{formatINR(item.price)}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => moveWishlistToCart(item)}
                    className="flex-1 py-2.5 bg-[#242424] text-[#F5F1E8] text-[10px] uppercase tracking-[0.18em] hover:bg-[#36332F] inline-flex items-center justify-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> Move to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFromWishlist(item.productId)}
                    aria-label="Remove from wishlist"
                    className="px-3 border border-[#E2D9CA] text-[#5F5A52] hover:text-[#8F3527] hover:border-[#8F3527]"
                  >
                    <Trash2 className="w-4 h-4 stroke-[1.5]" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
