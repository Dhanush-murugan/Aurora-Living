"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  Heart,
  Star,
  Plus,
  Minus,
  Truck,
  ShieldCheck,
  RotateCcw,
  ArrowLeft,
  Check,
  AlertCircle,
} from "lucide-react";
import type { ProductDTO } from "@/types";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR, getDiscountPercent } from "@/lib/pricing";
import { ProductCard } from "@/components/store/ProductCard";
import { RecentlyViewedRail } from "@/components/store/RecentlyViewedRail";
import { formatDate } from "@/lib/utils";

interface ReviewDTO {
  id: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  isVerified: boolean;
  createdAt: string;
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { addToCart, isWishlisted, toggleWishlist, trackProductView, showToast, user } = useStore();

  const [product, setProduct] = useState<(ProductDTO & { reviews: ReviewDTO[] }) | null>(null);
  const [related, setRelated] = useState<ProductDTO[]>([]);
  const [recommended, setRecommended] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Review form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewName, setReviewName] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products/${slug}`)
      .then(async (r) => {
        if (!r.ok) throw new Error("Product not found");
        return r.json();
      })
      .then((d) => {
        setProduct(d.product);
        setRelated(d.related || []);
        setRecommended(d.recommended || []);
        setSelectedImage(0);
        if (d.product?.variants?.[0]) {
          setSelectedVariantId(d.product.variants[0].id);
        }
        trackProductView({
          id: d.product.id,
          slug: d.product.slug,
          name: d.product.name,
          imageUrl: d.product.images?.[0]?.url || "/images/cat-decor.png",
          price: d.product.discountPrice ?? d.product.basePrice,
          basePrice: d.product.basePrice,
          categoryName: d.product.category?.name || "Collection",
        });
      })
      .catch(() => setError("We could not find this piece."))
      .finally(() => setLoading(false));
  }, [slug, trackProductView]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 animate-pulse grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 aspect-[4/5] bg-[#E8DEC9]/60" />
        <div className="lg:col-span-5 space-y-5">
          <div className="h-4 w-28 bg-[#E8DEC9]/60" />
          <div className="h-10 w-3/4 bg-[#E8DEC9]/60" />
          <div className="h-6 w-32 bg-[#E8DEC9]/60" />
          <div className="h-32 w-full bg-[#E8DEC9]/60" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-24 text-center">
        <h1 className="font-serif text-4xl">{error || "Product not found"}</h1>
        <Link
          href="/shop"
          className="inline-block mt-8 px-7 py-3 bg-[#242424] text-[#F5F1E8] text-xs uppercase tracking-[0.2em]"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const discountPct = getDiscountPercent(product.basePrice, product.discountPrice);
  const displayPrice = activeVariant?.price ?? product.discountPrice ?? product.basePrice;
  const wishlisted = isWishlisted(product.id);
  const uniqueColors = Array.from(
    new Map(product.variants.map((v) => [v.colorName, v.colorHex])).entries()
  );
  const uniqueSizes = Array.from(new Set(product.variants.map((v) => v.size)));

  const handleAddToCart = () => {
    if (!activeVariant) return;
    addToCart({
      productId: product.id,
      variantId: activeVariant.id,
      slug: product.slug,
      name: product.name,
      imageUrl: product.images[0]?.url || "/images/cat-decor.png",
      variantLabel: `${activeVariant.colorName} / ${activeVariant.size}`,
      unitPrice: activeVariant.price,
      quantity,
      maxStock: activeVariant.stock,
    });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          rating: reviewRating,
          title: reviewTitle,
          comment: reviewComment,
          userName: user?.name || reviewName || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not submit review.", "error");
        return;
      }
      setProduct((prev) =>
        prev
          ? {
              ...prev,
              reviewCount: prev.reviewCount + 1,
              reviews: [data.review, ...prev.reviews],
            }
          : prev
      );
      setReviewTitle("");
      setReviewComment("");
      setReviewName("");
      showToast("Thank you for sharing your review.");
    } catch {
      showToast("Failed to submit review.", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 lg:py-14">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#5F5A52] mb-8">
          <Link href="/shop" className="inline-flex items-center gap-1.5 hover:text-[#242424]">
            <ArrowLeft className="w-3.5 h-3.5" /> Shop
          </Link>
          <span>/</span>
          {product.category && (
            <>
              <Link
                href={`/categories/${product.category.slug}`}
                className="hover:text-[#242424]"
              >
                {product.category.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-[#242424] truncate">{product.name}</span>
        </div>

        {/* Main 2-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="aspect-[4/5] bg-white border border-[#E2D9CA] overflow-hidden">
              <img
                src={product.images[selectedImage]?.url || product.images[0]?.url}
                alt={product.images[selectedImage]?.alt || product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`aspect-square overflow-hidden border transition-colors ${
                      selectedImage === idx
                        ? "border-[#242424]"
                        : "border-[#E2D9CA] opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & Variant Selection */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div>
              {product.category && (
                <Link
                  href={`/categories/${product.category.slug}`}
                  className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]"
                >
                  {product.category.name}
                </Link>
              )}
              <h1 className="font-serif text-3xl sm:text-4xl mt-2 font-normal leading-tight">
                {product.name}
              </h1>
              <p className="mt-2 text-sm text-[#5F5A52]">{product.subtitle}</p>

              {/* Rating */}
              <div className="mt-3 flex items-center gap-2 text-xs">
                <div className="flex items-center gap-0.5 text-[#B89B62]">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-3.5 h-3.5 ${
                        n <= Math.round(product.ratingAvg || 5)
                          ? "fill-[#B89B62]"
                          : "text-[#D8C7AE]"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[#242424] font-medium">{product.ratingAvg.toFixed(1)}</span>
                <span className="text-[#5F5A52]">({product.reviewCount} reviews)</span>
              </div>
            </div>

            {/* Price */}
            <div className="py-4 border-y border-[#E2D9CA] flex items-baseline gap-3 tabular-nums">
              <span className="font-serif text-3xl text-[#242424]">{formatINR(displayPrice)}</span>
              {discountPct > 0 && activeVariant?.price < product.basePrice && (
                <>
                  <span className="text-base text-[#8B8378] line-through">
                    {formatINR(product.basePrice)}
                  </span>
                  <span className="text-xs uppercase tracking-[0.14em] text-[#9B7F4A]">
                    Save {discountPct}%
                  </span>
                </>
              )}
              <span className="ml-auto text-[11px] text-[#5F5A52]">Incl. options · +18% GST at checkout</span>
            </div>

            {/* Color Selection */}
            {uniqueColors.length > 0 && (
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#5F5A52] mb-2.5">
                  Finish / Color: <span className="text-[#242424]">{activeVariant?.colorName}</span>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {uniqueColors.map(([colorName, hex]) => {
                    const match = product.variants.find(
                      (v) => v.colorName === colorName && v.size === activeVariant?.size
                    ) || product.variants.find((v) => v.colorName === colorName);
                    const isSelected = activeVariant?.colorName === colorName;
                    return (
                      <button
                        key={colorName}
                        type="button"
                        onClick={() => match && setSelectedVariantId(match.id)}
                        className={`flex items-center gap-2 px-3 py-2 border text-xs transition-colors ${
                          isSelected
                            ? "border-[#242424] bg-white"
                            : "border-[#E2D9CA] bg-[#F5F1E8] hover:border-[#B89B62]"
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-[#C9BAA2]"
                          style={{ backgroundColor: hex }}
                        />
                        {colorName}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {uniqueSizes.length > 0 && (
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#5F5A52] mb-2.5">
                  Size: <span className="text-[#242424]">{activeVariant?.size}</span>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {uniqueSizes.map((size) => {
                    const match = product.variants.find(
                      (v) => v.size === size && v.colorName === activeVariant?.colorName
                    ) || product.variants.find((v) => v.size === size);
                    const isSelected = activeVariant?.size === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => match && setSelectedVariantId(match.id)}
                        className={`px-4 py-2 border text-xs tracking-wide transition-colors ${
                          isSelected
                            ? "border-[#242424] bg-[#242424] text-[#F5F1E8]"
                            : "border-[#E2D9CA] bg-white text-[#242424] hover:border-[#B89B62]"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Stock Indicator */}
            <div className="text-xs flex items-center gap-2">
              {activeVariant && activeVariant.stock > 4 ? (
                <span className="text-[#3E5A3C] inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" /> In stock & ready to dispatch ({activeVariant.stock} available)
                </span>
              ) : activeVariant && activeVariant.stock > 0 ? (
                <span className="text-[#9B7F4A] inline-flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" /> Low stock — only {activeVariant.stock} left in this finish
                </span>
              ) : (
                <span className="text-[#8F3527] inline-flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" /> Out of stock
                </span>
              )}
            </div>

            {/* Quantity + Actions */}
            <div className="flex items-stretch gap-3 pt-1">
              <div className="inline-flex items-center border border-[#D8C7AE] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-12 flex items-center justify-center hover:bg-[#F5F1E8]"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-sm tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(activeVariant?.stock || 1, q + 1))
                  }
                  className="w-10 h-12 flex items-center justify-center hover:bg-[#F5F1E8]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={!activeVariant || activeVariant.stock <= 0}
                onClick={handleAddToCart}
                className="flex-1 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.22em] hover:bg-[#36332F] disabled:opacity-45 transition-colors"
              >
                {activeVariant && activeVariant.stock > 0 ? "Add to Bag" : "Out of Stock"}
              </button>

              <button
                type="button"
                onClick={() =>
                  toggleWishlist({
                    productId: product.id,
                    slug: product.slug,
                    name: product.name,
                    imageUrl: product.images[0]?.url || "/images/cat-decor.png",
                    price: displayPrice,
                    basePrice: product.basePrice,
                    categoryName: product.category?.name || "Collection",
                    defaultVariantId: activeVariant?.id || product.id,
                    defaultVariantLabel: activeVariant
                      ? `${activeVariant.colorName} / ${activeVariant.size}`
                      : "Standard",
                    defaultStock: activeVariant?.stock ?? 0,
                  })
                }
                aria-label="Save to wishlist"
                className="w-12 h-12 border border-[#D8C7AE] bg-white flex items-center justify-center hover:border-[#242424] transition-colors"
              >
                <Heart
                  className={`w-4 h-4 ${wishlisted ? "fill-[#B89B62] text-[#B89B62]" : "text-[#242424]"}`}
                />
              </button>
            </div>

            {/* Service Promises */}
            <div className="grid grid-cols-3 gap-3 pt-2 text-[11px] text-[#5F5A52]">
              <div className="p-3 bg-white border border-[#E2D9CA] flex flex-col items-center text-center gap-1.5">
                <Truck className="w-4 h-4 text-[#9B7F4A] stroke-[1.4]" />
                <span>Free above ₹5k</span>
              </div>
              <div className="p-3 bg-white border border-[#E2D9CA] flex flex-col items-center text-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#9B7F4A] stroke-[1.4]" />
                <span>Razorpay Verified</span>
              </div>
              <div className="p-3 bg-white border border-[#E2D9CA] flex flex-col items-center text-center gap-1.5">
                <RotateCcw className="w-4 h-4 text-[#9B7F4A] stroke-[1.4]" />
                <span>7-Day Care</span>
              </div>
            </div>

            {/* Specifications */}
            <div className="pt-4 border-t border-[#E2D9CA] space-y-4 text-sm">
              <div>
                <h2 className="text-[11px] uppercase tracking-[0.18em] text-[#9B7F4A] mb-1.5">
                  About This Piece
                </h2>
                <p className="text-[#5F5A52] leading-relaxed">{product.description}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E2D9CA]">
                <div>
                  <h3 className="text-[11px] uppercase tracking-[0.18em] text-[#5F5A52] mb-1">
                    Materials
                  </h3>
                  <p className="text-xs text-[#242424] leading-relaxed">{product.materials}</p>
                </div>
                <div>
                  <h3 className="text-[11px] uppercase tracking-[0.18em] text-[#5F5A52] mb-1">
                    Dimensions
                  </h3>
                  <p className="text-xs text-[#242424] leading-relaxed">{product.dimensions}</p>
                </div>
              </div>
              <div className="pt-3 border-t border-[#E2D9CA]">
                <h3 className="text-[11px] uppercase tracking-[0.18em] text-[#5F5A52] mb-1">
                  Care Instructions
                </h3>
                <p className="text-xs text-[#242424] leading-relaxed">{product.careInstructions}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews */}
        <section className="mt-20 pt-16 border-t border-[#E2D9CA] grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">Reviews</p>
            <h2 className="font-serif text-3xl mt-1.5 font-normal">Write a Reflection</h2>
            <form onSubmit={handleReviewSubmit} className="mt-6 space-y-4 bg-white border border-[#E2D9CA] p-6">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-2">
                  Rating
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-0.5"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= reviewRating ? "fill-[#B89B62] text-[#B89B62]" : "text-[#D8C7AE]"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              {!user && (
                <input
                  type="text"
                  required
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
                />
              )}
              <input
                type="text"
                required
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Review headline"
                className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
              />
              <textarea
                required
                rows={4}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share how this piece feels in your space..."
                className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-3 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.2em] hover:bg-[#36332F] disabled:opacity-50"
              >
                {submittingReview ? "Publishing..." : "Submit Review"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <h3 className="font-serif text-3xl font-normal">
              Client Reviews ({product.reviews.length})
            </h3>
            {product.reviews.length === 0 ? (
              <p className="text-sm text-[#5F5A52]">Be the first to share your thoughts on this piece.</p>
            ) : (
              product.reviews.map((r) => (
                <div key={r.id} className="bg-white border border-[#E2D9CA] p-6 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-[#B89B62]">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${s <= r.rating ? "fill-[#B89B62]" : "text-[#D8C7AE]"}`}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#8B8378]">{formatDate(r.createdAt)}</span>
                  </div>
                  <h4 className="font-serif text-xl">{r.title}</h4>
                  <p className="text-sm text-[#5F5A52] leading-relaxed">{r.comment}</p>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#242424] pt-2">
                    {r.userName}{" "}
                    {r.isVerified && (
                      <span className="text-[#9B7F4A] ml-2">· Verified Buyer</span>
                    )}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20 pt-16 border-t border-[#E2D9CA]">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#5F5A52]">
              From the Same Category
            </p>
            <h2 className="font-serif text-3xl mt-1.5 mb-8 font-normal">Related Pieces</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* Recommended Cross-Category */}
        {recommended.length > 0 && (
          <section className="mt-20 pt-16 border-t border-[#E2D9CA]">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">
              Curated Pairings
            </p>
            <h2 className="font-serif text-3xl mt-1.5 mb-8 font-normal">Recommended For You</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {recommended.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      <RecentlyViewedRail excludeId={product.id} />
    </div>
  );
}
