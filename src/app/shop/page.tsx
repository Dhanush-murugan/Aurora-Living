"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { SlidersHorizontal, Search, X } from "lucide-react";
import type { CategoryDTO, ProductDTO } from "@/types";
import { ProductCard } from "@/components/store/ProductCard";

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [collection, setCollection] = useState(searchParams.get("collection") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "popular");
  const [priceRange, setPriceRange] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState(searchParams.get("q") || "");

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []))
      .catch(() => {});
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category && category !== "all") params.set("category", category);
    if (collection) params.set("collection", collection);
    if (sort) params.set("sort", sort);
    if (searchTerm.trim()) params.set("q", searchTerm.trim());

    if (priceRange === "under10") params.set("maxPrice", "10000");
    else if (priceRange === "10to25") {
      params.set("minPrice", "10000");
      params.set("maxPrice", "25000");
    } else if (priceRange === "25to60") {
      params.set("minPrice", "25000");
      params.set("maxPrice", "60000");
    } else if (priceRange === "over60") params.set("minPrice", "60000");

    try {
      const res = await fetch(`/api/products?${params.toString()}`);
      const data = await res.json();
      setProducts(data.products || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [category, collection, sort, priceRange, searchTerm]);

  useEffect(() => {
    const t = setTimeout(loadProducts, 160);
    return () => clearTimeout(t);
  }, [loadProducts]);

  const clearFilters = () => {
    setCategory("all");
    setCollection("");
    setSort("popular");
    setPriceRange("all");
    setSearchTerm("");
    router.replace("/shop");
  };

  const title =
    collection === "exclusive"
      ? "Exclusive Collections"
      : collection === "bestsellers"
      ? "Best Selling Pieces"
      : collection === "new"
      ? "New Arrivals"
      : "Shop All";

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      <div className="border-b border-[#E2D9CA] pb-8 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">
            Aurora Living Catalog
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl mt-2 font-normal">{title}</h1>
        </div>
        <p className="text-xs uppercase tracking-[0.18em] text-[#5F5A52]">
          {loading ? "Loading..." : `${products.length} pieces`}
        </p>
      </div>

      {/* Filters toolbar */}
      <div className="bg-white border border-[#E2D9CA] p-4 sm:p-5 mb-10 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#8B8378] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by product name or material..."
              className="w-full pl-9 pr-3 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
            />
          </div>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setCollection("");
            }}
            aria-label="Filter by category"
            className="px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            aria-label="Filter by price"
            className="px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
          >
            <option value="all">Any Price</option>
            <option value="under10">Under ₹10,000</option>
            <option value="10to25">₹10,000 – ₹25,000</option>
            <option value="25to60">₹25,000 – ₹60,000</option>
            <option value="over60">Above ₹60,000</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
          >
            <option value="popular">Sort: Popularity</option>
            <option value="newest">Sort: New Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        {/* Category pill strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#9B7F4A] shrink-0 mr-1" />
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setCollection("");
            }}
            className={`px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] border whitespace-nowrap transition-colors ${
              category === "all" && !collection
                ? "bg-[#242424] text-[#F5F1E8] border-[#242424]"
                : "bg-[#F5F1E8] text-[#5F5A52] border-[#E2D9CA] hover:border-[#B89B62]"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.slug);
                setCollection("");
              }}
              className={`px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] border whitespace-nowrap transition-colors ${
                category === cat.slug
                  ? "bg-[#242424] text-[#F5F1E8] border-[#242424]"
                  : "bg-[#F5F1E8] text-[#5F5A52] border-[#E2D9CA] hover:border-[#B89B62]"
              }`}
            >
              {cat.name}
            </button>
          ))}
          {(category !== "all" || collection || priceRange !== "all" || searchTerm) && (
            <button
              type="button"
              onClick={clearFilters}
              className="px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-[#8F3527] inline-flex items-center gap-1 whitespace-nowrap"
            >
              <X className="w-3 h-3" /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="animate-pulse space-y-3">
              <div className="aspect-[3/4] bg-[#E8DEC9]/60" />
              <div className="h-3 w-1/3 bg-[#E8DEC9]/60" />
              <div className="h-5 w-3/4 bg-[#E8DEC9]/60" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white border border-[#E2D9CA] p-16 text-center">
          <p className="font-serif text-3xl text-[#242424]">No pieces found</p>
          <p className="mt-2 text-sm text-[#5F5A52]">
            Try broadening your price filter or exploring another category.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 px-7 py-3 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.2em]"
          >
            Reset Filters
          </button>
        </div>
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

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-8 py-20 text-sm text-[#5F5A52]">Loading collection...</div>}>
      <ShopContent />
    </Suspense>
  );
}
