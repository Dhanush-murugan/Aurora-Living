"use client";

import React from "react";
import Link from "next/link";
import { Heart, Plus } from "lucide-react";
import type { ProductDTO } from "@/types";
import { formatINR, getDiscountPercent } from "@/lib/pricing";
import { useStore } from "@/components/providers/StoreProvider";
import { cn } from "@/lib/utils";

export function ProductCard({ product }: { product: ProductDTO }) {
  const { addToCart, isWishlisted, toggleWishlist } = useStore();

  const primaryImg = product.images[0]?.url || "/images/cat-decor.png";
  const secondaryImg = product.images[1]?.url || null;
  const defaultVariant = product.variants[0];
  const currentPrice = product.discountPrice ?? product.basePrice;
  const discountPct = getDiscountPercent(product.basePrice, product.discountPrice);
  const wishlisted = isWishlisted(product.id);
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);

  const uniqueColors = Array.from(
    new Map(product.variants.map((v) => [v.colorHex, v.colorName])).entries()
  ).slice(0, 4);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!defaultVariant) return;
    addToCart({
      productId: product.id,
      variantId: defaultVariant.id,
      slug: product.slug,
      name: product.name,
      imageUrl: primaryImg,
      variantLabel: `${defaultVariant.colorName} / ${defaultVariant.size}`,
      unitPrice: defaultVariant.price,
      quantity: 1,
      maxStock: defaultVariant.stock,
    });
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      imageUrl: primaryImg,
      price: defaultVariant?.price ?? currentPrice,
      basePrice: product.basePrice,
      categoryName: product.category?.name || "Collection",
      defaultVariantId: defaultVariant?.id || product.id,
      defaultVariantLabel: defaultVariant
        ? `${defaultVariant.colorName} / ${defaultVariant.size}`
        : "Standard",
      defaultStock: defaultVariant?.stock ?? 0,
    });
  };

  return (
    <div className="group flex flex-col">
      <Link
        href={`/product/${product.slug}`}
        className="relative aspect-[3/4] bg-white border border-[#E2D9CA] overflow-hidden block"
      >
        <img
          src={primaryImg}
          alt={product.name}
          loading="lazy"
          className={cn(
            "w-full h-full object-cover transition-all duration-700 ease-out",
            secondaryImg
              ? "group-hover:opacity-0 group-hover:scale-[1.03]"
              : "group-hover:scale-[1.04]"
          )}
        />
        {secondaryImg && (
          <img
            src={secondaryImg}
            alt={`${product.name} interior view`}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-700 ease-out"
          />
        )}

        {/* Quiet Editorial Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isNewArrival && (
            <span className="bg-[#F5F1E8]/95 text-[#242424] text-[10px] tracking-[0.16em] uppercase px-2.5 py-1 border border-[#D8C7AE]">
              New
            </span>
          )}
          {discountPct > 0 && (
            <span className="bg-[#242424] text-[#F5F1E8] text-[10px] tracking-[0.12em] uppercase px-2.5 py-1">
              −{discountPct}%
            </span>
          )}
          {totalStock <= 0 && (
            <span className="bg-[#5F5A52] text-white text-[10px] tracking-[0.14em] uppercase px-2.5 py-1">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#F5F1E8]/90 border border-[#E2D9CA] flex items-center justify-center hover:bg-white transition-colors"
        >
          <Heart
            className={cn(
              "w-3.5 h-3.5 stroke-[1.6] transition-colors",
              wishlisted ? "fill-[#B89B62] text-[#B89B62]" : "text-[#242424]"
            )}
          />
        </button>

        {/* Quick Add slide-up bar */}
        {totalStock > 0 && (
          <button
            type="button"
            onClick={handleQuickAdd}
            className="absolute left-3 right-3 bottom-3 py-2.5 bg-[#242424]/92 text-[#F5F1E8] text-[10px] tracking-[0.2em] uppercase flex items-center justify-center gap-1.5 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:bg-[#242424]"
          >
            <Plus className="w-3 h-3" /> Quick Add
          </button>
        )}
      </Link>

      {/* Details */}
      <div className="pt-3.5 flex flex-col gap-1">
        {product.category?.name && (
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#5F5A52]">
            {product.category.name}
          </p>
        )}
        <Link
          href={`/product/${product.slug}`}
          className="font-serif text-[19px] leading-snug text-[#242424] group-hover:text-[#9B7F4A] transition-colors line-clamp-1"
        >
          {product.name}
        </Link>
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-[14px] font-medium text-[#242424]">
              {formatINR(currentPrice)}
            </span>
            {discountPct > 0 && (
              <span className="text-[12px] text-[#8B8378] line-through">
                {formatINR(product.basePrice)}
              </span>
            )}
          </div>
          {uniqueColors.length > 0 && (
            <div className="flex items-center gap-1.5">
              {uniqueColors.map(([hex, name]) => (
                <span
                  key={hex}
                  title={name}
                  className="w-3 h-3 rounded-full border border-[#C9BAA2]"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
