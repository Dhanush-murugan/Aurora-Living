"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type {
  AuthUser,
  CartItemState,
  RecentlyViewedState,
  WishlistItemState,
} from "@/types";
import { calculateOrderTotals, type PriceBreakdown } from "@/lib/pricing";

interface ToastMessage {
  id: string;
  text: string;
  type: "info" | "success" | "error";
}

interface StoreContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;

  cart: CartItemState[];
  cartCount: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: CartItemState) => void;
  removeFromCart: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;

  appliedCoupon: { code: string; discountAmount: number; description: string } | null;
  applyCoupon: (code: string) => Promise<{ ok: boolean; error?: string }>;
  removeCoupon: () => void;
  totals: PriceBreakdown;

  wishlist: WishlistItemState[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (item: WishlistItemState) => void;
  removeFromWishlist: (productId: string) => void;
  moveWishlistToCart: (item: WishlistItemState) => void;

  recentlyViewed: RecentlyViewedState[];
  trackProductView: (item: RecentlyViewedState) => void;

  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  showToast: (text: string, type?: "info" | "success" | "error") => void;
  toasts: ToastMessage[];
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "aurora_cart_v1";
const WISHLIST_KEY = "aurora_wishlist_v1";
const RECENT_KEY = "aurora_recent_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartItemState[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItemState[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedState[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
    description: string;
  } | null>(null);

  const showToast = useCallback((text: string, type: "info" | "success" | "error" = "success") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  // Hydrate persisted client state & fetch session
  useEffect(() => {
    try {
      const rawCart = localStorage.getItem(CART_KEY);
      const rawWish = localStorage.getItem(WISHLIST_KEY);
      const rawRecent = localStorage.getItem(RECENT_KEY);
      if (rawCart) setCart(JSON.parse(rawCart));
      if (rawWish) setWishlist(JSON.parse(rawWish));
      if (rawRecent) setRecentlyViewed(JSON.parse(rawRecent));
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {}
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recentlyViewed));
    } catch {}
  }, [recentlyViewed, hydrated]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    showToast("Signed out safely.", "info");
  }, [showToast]);

  const addToCart = useCallback(
    (incoming: CartItemState) => {
      if (incoming.maxStock <= 0) {
        showToast("This variant is currently out of stock.", "error");
        return;
      }
      setCart((prev) => {
        const idx = prev.findIndex((c) => c.variantId === incoming.variantId);
        if (idx >= 0) {
          const next = [...prev];
          const updatedQty = Math.min(incoming.maxStock, next[idx].quantity + incoming.quantity);
          next[idx] = { ...next[idx], quantity: updatedQty };
          return next;
        }
        return [...prev, { ...incoming, quantity: Math.min(incoming.quantity, incoming.maxStock) }];
      });
      setCartOpen(true);
      showToast(`Added ${incoming.name} to your bag.`);
    },
    [showToast]
  );

  const removeFromCart = useCallback(
    (variantId: string) => {
      setCart((prev) => prev.filter((c) => c.variantId !== variantId));
      showToast("Removed item from bag.", "info");
    },
    [showToast]
  );

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((c) => c.variantId !== variantId));
      return;
    }
    setCart((prev) =>
      prev.map((c) =>
        c.variantId === variantId ? { ...c, quantity: Math.min(quantity, c.maxStock) } : c
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
  }, []);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  // Re-validate coupon if subtotal drops below minimum
  const applyCoupon = useCallback(
    async (code: string) => {
      try {
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, subtotal }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || "Invalid coupon code." };
        }
        setAppliedCoupon({
          code: data.coupon.code,
          discountAmount: data.coupon.discountAmount,
          description: data.coupon.description,
        });
        showToast(`Coupon ${data.coupon.code} applied.`);
        return { ok: true };
      } catch {
        return { ok: false, error: "Could not validate coupon right now." };
      }
    },
    [subtotal, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    showToast("Coupon removed.", "info");
  }, [showToast]);

  const effectiveDiscount = appliedCoupon ? Math.min(appliedCoupon.discountAmount, subtotal) : 0;
  const totals = calculateOrderTotals(subtotal, effectiveDiscount);
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const isWishlisted = useCallback(
    (productId: string) => wishlist.some((w) => w.productId === productId),
    [wishlist]
  );

  const toggleWishlist = useCallback(
    (item: WishlistItemState) => {
      setWishlist((prev) => {
        const exists = prev.some((w) => w.productId === item.productId);
        if (exists) {
          showToast(`Removed ${item.name} from wishlist.`, "info");
          if (user) {
            fetch(`/api/wishlist/${item.productId}`, { method: "DELETE" }).catch(() => {});
          }
          return prev.filter((w) => w.productId !== item.productId);
        }
        showToast(`Saved ${item.name} to wishlist.`);
        if (user) {
          fetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId: item.productId }),
          }).catch(() => {});
        }
        return [item, ...prev];
      });
    },
    [showToast, user]
  );

  const removeFromWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => prev.filter((w) => w.productId !== productId));
      if (user) {
        fetch(`/api/wishlist/${productId}`, { method: "DELETE" }).catch(() => {});
      }
      showToast("Removed from wishlist.", "info");
    },
    [showToast, user]
  );

  const moveWishlistToCart = useCallback(
    (item: WishlistItemState) => {
      addToCart({
        productId: item.productId,
        variantId: item.defaultVariantId,
        slug: item.slug,
        name: item.name,
        imageUrl: item.imageUrl,
        variantLabel: item.defaultVariantLabel,
        unitPrice: item.price,
        quantity: 1,
        maxStock: Math.max(1, item.defaultStock),
      });
      setWishlist((prev) => prev.filter((w) => w.productId !== item.productId));
    },
    [addToCart]
  );

  const trackProductView = useCallback((item: RecentlyViewedState) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((r) => r.id !== item.id);
      return [item, ...filtered].slice(0, 8);
    });
  }, []);

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        refreshUser,
        logout,
        cart,
        cartCount,
        cartOpen,
        setCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        totals,
        wishlist,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
        moveWishlistToCart,
        recentlyViewed,
        trackProductView,
        searchOpen,
        setSearchOpen,
        showToast,
        toasts,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
