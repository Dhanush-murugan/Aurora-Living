"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X, ArrowRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { ProductDTO } from "@/types";
import { formatINR } from "@/lib/pricing";

export function SearchModal() {
  const { searchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(query.trim())}&limit=6`);
        const data = await res.json();
        setResults(data.products || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="absolute inset-0 bg-[#242424]/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ y: -32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative bg-[#F5F1E8] border-b border-[#E2D9CA] shadow-xl px-5 sm:px-8 py-8"
          >
            <div className="max-w-4xl mx-auto">
              <form onSubmit={handleSubmit} className="flex items-center gap-4 border-b border-[#242424] pb-3">
                <Search className="w-5 h-5 text-[#5F5A52] stroke-[1.5]" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search sofas, travertine tables, lighting, linen..."
                  className="flex-1 bg-transparent text-lg sm:text-xl font-serif outline-none placeholder:text-[#8B8378]"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-1 text-[#5F5A52] hover:text-[#242424]"
                >
                  <X className="w-5 h-5 stroke-[1.5]" />
                </button>
              </form>

              {!query.trim() && (
                <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-[#5F5A52]">
                  <span className="uppercase tracking-[0.16em]">Popular:</span>
                  {["Sofa", "Travertine", "Lamp", "Linen", "Stoneware", "Olive"].map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="px-3 py-1 bg-white border border-[#E2D9CA] hover:border-[#B89B62] transition-colors"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              )}

              {loading && (
                <p className="mt-6 text-xs uppercase tracking-[0.16em] text-[#5F5A52]">
                  Searching collection...
                </p>
              )}

              {!loading && query.trim() && results.length === 0 && (
                <p className="mt-6 text-sm text-[#5F5A52]">
                  No pieces matched “{query}”. Try searching by material or category.
                </p>
              )}

              {!loading && results.length > 0 && (
                <div className="mt-6">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
                    {results.map((p) => (
                      <Link
                        key={p.id}
                        href={`/product/${p.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="group flex flex-col gap-2"
                      >
                        <div className="aspect-[4/5] bg-white border border-[#E2D9CA] overflow-hidden">
                          <img
                            src={p.images[0]?.url || "/images/cat-decor.png"}
                            alt={p.name}
                            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                          />
                        </div>
                        <p className="font-serif text-base leading-snug group-hover:text-[#9B7F4A] transition-colors">
                          {p.name}
                        </p>
                        <p className="text-xs text-[#5F5A52] tabular-nums">
                          {formatINR(p.discountPrice ?? p.basePrice)}
                        </p>
                      </Link>
                    ))}
                  </div>
                  <div className="mt-6 text-right">
                    <Link
                      href={`/search?q=${encodeURIComponent(query.trim())}`}
                      onClick={() => setSearchOpen(false)}
                      className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#242424] hover:text-[#9B7F4A]"
                    >
                      View all results <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
