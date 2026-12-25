"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR, FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
    totals,
  } = useStore();

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - totals.taxableAmount);

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="absolute inset-0 bg-[#242424]/45 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-[#F5F1E8] flex flex-col shadow-2xl border-l border-[#E2D9CA]"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#E2D9CA] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 stroke-[1.5]" />
                <h2 className="font-serif text-2xl font-normal tracking-wide">Your Bag</h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="p-1 text-[#5F5A52] hover:text-[#242424] transition-colors"
              >
                <X className="w-5 h-5 stroke-[1.5]" />
              </button>
            </div>

            {/* Free shipping hint */}
            {cart.length > 0 && (
              <div className="px-6 py-3 bg-[#ECE5D8] text-[12px] text-[#242424] border-b border-[#E2D9CA]">
                {remainingForFreeShipping === 0 ? (
                  <span>You have unlocked complimentary Pan-India shipping.</span>
                ) : (
                  <span>
                    Add <strong>{formatINR(remainingForFreeShipping)}</strong> more for complimentary delivery.
                  </span>
                )}
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-10 h-10 text-[#C9BAA2] stroke-[1.2] mb-4" />
                  <p className="font-serif text-2xl text-[#242424]">Your bag is empty</p>
                  <p className="mt-2 text-sm text-[#5F5A52] max-w-xs">
                    Explore our curated furniture, lighting, and natural stone collections.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setCartOpen(false)}
                    className="mt-6 px-7 py-3 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.2em] hover:bg-[#36332F] transition-colors"
                  >
                    Explore Shop
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-[#E2D9CA]">
                  {cart.map((item) => (
                    <li key={item.variantId} className="py-5 first:pt-0 flex gap-4">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="w-20 h-24 bg-white border border-[#E2D9CA] overflow-hidden shrink-0"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/product/${item.slug}`}
                            onClick={() => setCartOpen(false)}
                            className="font-serif text-lg leading-tight text-[#242424] hover:text-[#9B7F4A] transition-colors line-clamp-1"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.variantId)}
                            aria-label="Remove item"
                            className="text-[#8B8378] hover:text-[#242424] p-0.5"
                          >
                            <Trash2 className="w-3.5 h-3.5 stroke-[1.5]" />
                          </button>
                        </div>
                        <p className="text-xs text-[#5F5A52] mt-1">{item.variantLabel}</p>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#D8C7AE] bg-white">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center hover:bg-[#F5F1E8]"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center text-xs tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center hover:bg-[#F5F1E8]"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-sm font-medium tabular-nums">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer Totals */}
            {cart.length > 0 && (
              <div className="px-6 py-5 bg-white border-t border-[#E2D9CA] space-y-3">
                <div className="flex justify-between text-xs text-[#5F5A52]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatINR(totals.subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs text-[#5F5A52]">
                  <span>Estimated GST (18%)</span>
                  <span className="tabular-nums">{formatINR(totals.taxAmount)}</span>
                </div>
                <div className="flex justify-between text-xs text-[#5F5A52]">
                  <span>Shipping</span>
                  <span className="tabular-nums">
                    {totals.shippingAmount === 0 ? "Complimentary" : formatINR(totals.shippingAmount)}
                  </span>
                </div>
                <div className="pt-3 border-t border-[#E2D9CA] flex justify-between text-sm font-medium text-[#242424]">
                  <span>Estimated Total</span>
                  <span className="tabular-nums">{formatINR(totals.totalAmount)}</span>
                </div>
                <div className="pt-2 grid grid-cols-2 gap-3">
                  <Link
                    href="/cart"
                    onClick={() => setCartOpen(false)}
                    className="py-3 border border-[#242424] text-[#242424] text-center text-[11px] uppercase tracking-[0.18em] hover:bg-[#F5F1E8] transition-colors"
                  >
                    View Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="py-3 bg-[#242424] text-[#F5F1E8] text-center text-[11px] uppercase tracking-[0.18em] hover:bg-[#36332F] transition-colors flex items-center justify-center gap-1.5"
                  >
                    Checkout <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
