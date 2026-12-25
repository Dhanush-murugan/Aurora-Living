"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR } from "@/lib/pricing";

export default function CartPage() {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    totals,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useStore();
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [applying, setApplying] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    setApplying(true);
    const res = await applyCoupon(couponInput);
    if (!res.ok) setCouponError(res.error || "Invalid coupon.");
    else setCouponInput("");
    setApplying(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 min-h-[65vh]">
      <div className="border-b border-[#E2D9CA] pb-8 mb-10">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">Review Order</p>
        <h1 className="font-serif text-4xl sm:text-5xl mt-2 font-normal">Shopping Bag</h1>
      </div>

      {cart.length === 0 ? (
        <div className="bg-white border border-[#E2D9CA] p-16 text-center max-w-xl mx-auto">
          <ShoppingBag className="w-10 h-10 text-[#D8C7AE] mx-auto mb-4 stroke-[1.2]" />
          <h2 className="font-serif text-3xl">Your bag is currently empty</h2>
          <p className="mt-2 text-sm text-[#5F5A52]">
            Discover sculptural furniture and calm home essentials crafted for modern living.
          </p>
          <Link
            href="/shop"
            className="inline-block mt-7 px-8 py-3.5 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.2em]"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Items table */}
          <div className="lg:col-span-8 bg-white border border-[#E2D9CA] divide-y divide-[#E2D9CA]">
            {cart.map((item) => (
              <div key={item.variantId} className="p-5 sm:p-6 flex gap-5">
                <Link
                  href={`/product/${item.slug}`}
                  className="w-24 h-30 bg-[#F5F1E8] border border-[#E2D9CA] overflow-hidden shrink-0"
                >
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <Link
                      href={`/product/${item.slug}`}
                      className="font-serif text-2xl hover:text-[#9B7F4A] transition-colors"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-[#5F5A52] mt-1">{item.variantLabel}</p>
                    <p className="text-sm mt-2 tabular-nums text-[#5F5A52]">
                      {formatINR(item.unitPrice)} each
                    </p>
                  </div>

                  <div className="flex items-center gap-5">
                    <div className="inline-flex items-center border border-[#D8C7AE]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        className="w-8 h-9 flex items-center justify-center hover:bg-[#F5F1E8]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-9 text-center text-sm tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                        className="w-8 h-9 flex items-center justify-center hover:bg-[#F5F1E8]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-medium tabular-nums min-w-[80px] text-right">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.variantId)}
                      aria-label="Remove item"
                      className="text-[#8B8378] hover:text-[#8F3527]"
                    >
                      <Trash2 className="w-4 h-4 stroke-[1.5]" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Panel */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-[#E2D9CA] p-6 space-y-4">
              <h2 className="font-serif text-2xl font-normal border-b border-[#E2D9CA] pb-3">
                Order Summary
              </h2>

              {/* Coupon */}
              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label className="text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] flex items-center gap-1.5">
                  <Tag className="w-3 h-3 text-[#9B7F4A]" /> Promotional Code
                </label>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between px-3 py-2.5 bg-[#F5F1E8] border border-[#B89B62] text-xs">
                    <span>
                      <strong>{appliedCoupon.code}</strong> applied
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-[#8F3527] uppercase tracking-wider text-[10px]"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Try AURORA10"
                      className="flex-1 px-3 py-2 bg-[#F5F1E8] border border-[#E2D9CA] text-xs uppercase outline-none focus:border-[#B89B62]"
                    />
                    <button
                      type="submit"
                      disabled={applying}
                      className="px-4 py-2 border border-[#242424] text-[10px] uppercase tracking-[0.18em] hover:bg-[#242424] hover:text-[#F5F1E8] transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                )}
                {couponError && <p className="text-[11px] text-[#8F3527]">{couponError}</p>}
              </form>

              <div className="pt-3 space-y-2.5 text-sm border-t border-[#E2D9CA]">
                <div className="flex justify-between text-[#5F5A52]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatINR(totals.subtotal)}</span>
                </div>
                {totals.discountAmount > 0 && (
                  <div className="flex justify-between text-[#3E5A3C]">
                    <span>Coupon Discount</span>
                    <span className="tabular-nums">−{formatINR(totals.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#5F5A52]">
                  <span>GST (18%)</span>
                  <span className="tabular-nums">{formatINR(totals.taxAmount)}</span>
                </div>
                <div className="flex justify-between text-[#5F5A52]">
                  <span>Shipping</span>
                  <span className="tabular-nums">
                    {totals.shippingAmount === 0 ? "Complimentary" : formatINR(totals.shippingAmount)}
                  </span>
                </div>
                <div className="pt-3 border-t border-[#E2D9CA] flex justify-between text-base font-medium text-[#242424]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatINR(totals.totalAmount)}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="w-full py-3.5 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.22em] hover:bg-[#36332F] transition-colors flex items-center justify-center gap-2"
              >
                Proceed to Checkout <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <p className="text-[11px] text-center text-[#8B8378]">
                Final totals & discounts are verified server-side on order placement.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
