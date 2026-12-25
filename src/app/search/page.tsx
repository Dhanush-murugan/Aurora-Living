"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import type { ProductDTO } from "@/types";
import { ProductCard } from "@/components/store/ProductCard";

function SearchPageContent() {
  const params = useSearchParams();
  const initialQ = params.get("q") || "";
  const [query, setQuery] = useState(initialQ);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(query.trim())}&limit=24`
        );
        const data = await res.json();
        setProducts(data.products || []);
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => clearTimeout(t);
  }, [query]);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      <div className="max-w-2xl mb-12">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">Search</p>
        <h1 className="font-serif text-4xl sm:text-5xl mt-2 font-normal">
          Find your next piece
        </h1>
        <div className="mt-6 flex items-center gap-3 border-b border-[#242424] pb-3">
          <Search className="w-5 h-5 text-[#5F5A52]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sofa, lamp, travertine, bedding, olive..."
            className="flex-1 bg-transparent text-lg font-serif outline-none"
          />
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-[#5F5A52]">Searching collection...</p>
      ) : products.length === 0 ? (
        <p className="text-sm text-[#5F5A52] py-12">
          No results found for “{query}”. Try another material or category name.
        </p>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-8 py-20 text-sm">Loading search...</div>}>
      <SearchPageContent />
    </Suspense>
  );
}
