"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/shop?collection=exclusive", label: "Collections" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Journal" },
  { href: "/track-order", label: "Track Order" },
];

export function Navbar() {
  const pathname = usePathname();
  const { cartCount, wishlist, setCartOpen, setSearchOpen, user } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Hide storefront navbar on Admin workspace for clean separation
  if (pathname?.startsWith("/admin")) return null;

  const transparent = isHome && !scrolled && !mobileOpen;

  return (
    <>
      {/* Quiet top announcement bar */}
      <div className="bg-[#242424] text-[#F5F1E8] text-[11px] tracking-[0.16em] uppercase py-2 px-4 text-center">
        Complimentary Pan-India delivery above ₹5,000 &nbsp;·&nbsp; Use code{" "}
        <span className="text-[#D8C7AE] font-medium">AURORA10</span> for 10% off
      </div>

      <header
        className={cn(
          "sticky top-0 z-40 transition-all duration-300 border-b",
          transparent
            ? "bg-[#F5F1E8]/90 backdrop-blur-md border-transparent"
            : "bg-[#F5F1E8]/95 backdrop-blur-md border-[#E2D9CA]"
        )}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-18 flex items-center justify-between gap-4">
          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden p-1.5 -ml-1.5 text-[#242424] hover:text-[#9B7F4A] transition-colors"
          >
            <Menu className="w-5 h-5 stroke-[1.5]" />
          </button>

          {/* Wordmark */}
          <Link
            href="/"
            className="font-serif text-[22px] sm:text-[26px] tracking-[0.18em] font-medium text-[#242424] uppercase whitespace-nowrap"
          >
            Aurora Living
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Main navigation">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "editorial-link text-[12px] tracking-[0.14em] uppercase transition-colors",
                    active ? "text-[#242424] font-medium" : "text-[#5F5A52] hover:text-[#242424]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Action Icons */}
          <div className="flex items-center gap-3.5 sm:gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="p-1 text-[#242424] hover:text-[#9B7F4A] transition-colors"
            >
              <Search className="w-[18px] h-[18px] stroke-[1.5]" />
            </button>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative p-1 text-[#242424] hover:text-[#9B7F4A] transition-colors hidden sm:inline-flex"
            >
              <Heart className="w-[18px] h-[18px] stroke-[1.5]" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#B89B62] text-white text-[10px] flex items-center justify-center font-medium">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                aria-label="Admin Dashboard"
                title="Admin Dashboard"
                className="p-1 text-[#9B7F4A] hover:text-[#242424] transition-colors hidden sm:inline-flex"
              >
                <ShieldCheck className="w-[18px] h-[18px] stroke-[1.6]" />
              </Link>
            )}

            <Link
              href={user ? "/account" : "/login"}
              aria-label={user ? "My Account" : "Sign In"}
              className="p-1 text-[#242424] hover:text-[#9B7F4A] transition-colors"
            >
              <User className="w-[18px] h-[18px] stroke-[1.5]" />
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Shopping Bag"
              className="relative p-1 text-[#242424] hover:text-[#9B7F4A] transition-colors"
            >
              <ShoppingBag className="w-[18px] h-[18px] stroke-[1.5]" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#242424] text-[#F5F1E8] text-[10px] flex items-center justify-center font-medium">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-[#242424]/40 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-0 top-0 bottom-0 w-[82%] max-w-sm bg-[#F5F1E8] p-6 flex flex-col justify-between shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-[#E2D9CA]">
                  <span className="font-serif text-xl tracking-[0.16em] uppercase">
                    Aurora Living
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5 stroke-[1.5]" />
                  </button>
                </div>

                <nav className="mt-8 flex flex-col gap-5">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="font-serif text-2xl text-[#242424] hover:text-[#9B7F4A] transition-colors"
                    >
                      {link.label}
                    </Link>
                  ))}
                  <Link
                    href="/wishlist"
                    className="font-serif text-2xl text-[#242424] hover:text-[#9B7F4A] transition-colors"
                  >
                    Wishlist ({wishlist.length})
                  </Link>
                  <Link
                    href="/contact"
                    className="font-serif text-2xl text-[#242424] hover:text-[#9B7F4A] transition-colors"
                  >
                    Contact
                  </Link>
                  <Link
                    href="/faq"
                    className="font-serif text-2xl text-[#242424] hover:text-[#9B7F4A] transition-colors"
                  >
                    FAQ
                  </Link>
                </nav>
              </div>

              <div className="pt-6 border-t border-[#E2D9CA] flex flex-col gap-3">
                <Link
                  href={user ? "/account" : "/login"}
                  className="w-full py-3 bg-[#242424] text-[#F5F1E8] text-center text-xs tracking-[0.18em] uppercase"
                >
                  {user ? `Account — ${user.name}` : "Sign In / Register"}
                </Link>
                {user?.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="w-full py-3 border border-[#B89B62] text-[#242424] text-center text-xs tracking-[0.18em] uppercase"
                  >
                    Admin Dashboard
                  </Link>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
