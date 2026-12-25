import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Truck, RotateCcw, Instagram } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/store/ProductCard";
import { NewsletterForm } from "@/components/store/NewsletterForm";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, bestSellers, newArrivals, exclusiveProducts, promoBanner, heroBanner] =
    await Promise.all([
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.product.findMany({
        where: { isActive: true, isBestSeller: true },
        orderBy: { soldCount: "desc" },
        take: 4,
        include: {
          category: { select: { name: true, slug: true } },
          images: { orderBy: { sortOrder: "asc" } },
          variants: { orderBy: { price: "asc" } },
        },
      }),
      prisma.product.findMany({
        where: { isActive: true, isNewArrival: true },
        orderBy: { createdAt: "desc" },
        take: 4,
        include: {
          category: { select: { name: true, slug: true } },
          images: { orderBy: { sortOrder: "asc" } },
          variants: { orderBy: { price: "asc" } },
        },
      }),
      prisma.product.findMany({
        where: { isActive: true, isExclusive: true },
        take: 3,
        include: {
          category: { select: { name: true, slug: true } },
          images: { orderBy: { sortOrder: "asc" } },
          variants: { orderBy: { price: "asc" } },
        },
      }),
      prisma.banner.findFirst({
        where: { placement: "PROMO", isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.banner.findFirst({
        where: { placement: "HERO", isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
    ]);

  const testimonials = [
    {
      quote:
        "The Solace sofa transformed our living room into a sunlit gallery. Every curve, fabric weave, and oak edge feels genuinely bespoke.",
      author: "Ananya Krishnan",
      city: "Chennai",
    },
    {
      quote:
        "Finally an Indian home brand with international restraint. The travertine coffee table and alabaster pendant look straight out of Milan.",
      author: "Priya Menon",
      city: "Bengaluru",
    },
    {
      quote:
        "Packaging, delivery updates, and WhatsApp concierge support were seamless. Our linen bedding feels softer with every wash.",
      author: "Rohan Mehta",
      city: "Mumbai",
    },
  ];

  const igGallery = [
    { src: "/images/hero-living.png", alt: "Morning light in the Aurora living room" },
    { src: "/images/cat-furniture.png", alt: "Atelier oak lounge armchair" },
    { src: "/images/prod-coffee-table.png", alt: "Fluted Roman travertine coffee table" },
    { src: "/images/cat-bedding.png", alt: "Stone-washed Belgian linen bedroom" },
    { src: "/images/prod-pendant.png", alt: "Solstice alabaster dome pendant" },
    { src: "/images/cat-kitchen.png", alt: "Artisan matte cream stoneware table" },
  ];

  return (
    <div className="bg-[#F5F1E8]">
      {/* 1. Editorial Full-Bleed Hero Banner */}
      <section className="relative w-full h-[86vh] min-h-[560px] max-h-[860px] overflow-hidden bg-[#242424]">
        <img
          src={heroBanner?.imageUrl || "/images/hero-living.png"}
          alt="Aurora Living sunlit minimalist interior"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1815]/75 via-[#1A1815]/25 to-transparent" />
        <div className="relative h-full max-w-7xl mx-auto px-5 sm:px-8 flex flex-col justify-end pb-16 sm:pb-24">
          <div className="max-w-2xl text-[#F5F1E8]">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#D8C7AE] mb-4">
              Autumn / Winter 2026 Collection
            </p>
            <h1 className="font-serif text-[clamp(2.6rem,5.8vw,4.9rem)] leading-[1.04] font-normal tracking-[-0.01em]">
              {heroBanner?.title || "Spaces Shaped in Quiet Light"}
            </h1>
            <p className="mt-5 text-[15px] sm:text-base text-[#F5F1E8]/88 leading-relaxed max-w-lg font-light">
              {heroBanner?.subtitle ||
                "Timeless furniture, natural stone, and Belgian linen crafted for calm, modern living."}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href={heroBanner?.ctaHref || "/shop"}
                className="px-8 py-4 bg-[#F5F1E8] text-[#242424] text-[11px] uppercase tracking-[0.22em] hover:bg-[#D8C7AE] transition-colors inline-flex items-center gap-2.5"
              >
                {heroBanner?.ctaLabel || "Shop Now"} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/shop?collection=exclusive"
                className="px-7 py-4 border border-[#F5F1E8]/70 text-[#F5F1E8] text-[11px] uppercase tracking-[0.22em] hover:bg-[#F5F1E8]/12 transition-colors"
              >
                Explore Collections
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet editorial intro statement */}
      <section className="max-w-4xl mx-auto px-5 sm:px-8 py-20 text-center">
        <p className="text-[11px] uppercase tracking-[0.24em] text-[#9B7F4A] mb-4">
          Modern Premium Living
        </p>
        <p className="font-serif text-2xl sm:text-4xl leading-[1.32] text-[#242424] font-normal">
          Curated silhouettes in warm ivory, honed travertine, brushed brass, and natural oak—designed to bring architectural stillness to everyday rituals.
        </p>
      </section>

      {/* 2. Featured Categories (All 7) */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#5F5A52]">
              Shop by Room & Craft
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl mt-1.5 font-normal">
              Featured Categories
            </h2>
          </div>
          <Link
            href="/categories"
            className="editorial-link text-xs uppercase tracking-[0.18em] text-[#242424] inline-flex items-center gap-1.5"
          >
            View all 7 categories <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {categories.map((cat, idx) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className={`group relative overflow-hidden bg-[#242424] border border-[#E2D9CA] ${
                idx === 0 ? "col-span-2 aspect-[16/10] md:aspect-[4/3]" : "aspect-[3/4]"
              }`}
            >
              <img
                src={cat.imageUrl}
                alt={cat.name}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A1815]/70 via-transparent to-transparent" />
              <div className="absolute left-5 right-5 bottom-5 flex items-end justify-between text-[#F5F1E8]">
                <div>
                  <h3 className="font-serif text-xl sm:text-2xl font-normal">{cat.name}</h3>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#D8C7AE] mt-1 inline-block">
                    Explore
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 opacity-75 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Best Selling Products */}
      <section className="bg-white border-y border-[#E2D9CA]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#5F5A52]">
                Client Favorites
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl mt-1.5 font-normal">
                Best Selling Pieces
              </h2>
            </div>
            <Link
              href="/shop?collection=bestsellers"
              className="editorial-link text-xs uppercase tracking-[0.18em] text-[#242424] inline-flex items-center gap-1.5"
            >
              Shop best sellers <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {bestSellers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Exclusive Collections (West Elm asymmetric editorial split) */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <div className="aspect-[16/11] overflow-hidden border border-[#E2D9CA] bg-white">
              <img
                src="/images/promo-collection.png"
                alt="Aurora Living Exclusive Travertine & Linen Collection"
                className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-700"
              />
            </div>
          </div>
          <div className="lg:col-span-5 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">
              Limited Studio Edition
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl leading-[1.1] font-normal">
              The Travertine & Flax Collection
            </h2>
            <p className="text-[15px] text-[#5F5A52] leading-relaxed">
              Hand-selected monolithic stone tables paired with sculptural lighting and unbleached European linen. Produced in numbered small batches with dedicated white-glove delivery.
            </p>
            <div className="pt-2 space-y-3 border-t border-[#E2D9CA]">
              {exclusiveProducts.map((item) => (
                <Link
                  key={item.id}
                  href={`/product/${item.slug}`}
                  className="flex items-center justify-between py-2 border-b border-[#E2D9CA]/70 text-sm hover:text-[#9B7F4A] transition-colors"
                >
                  <span className="font-serif text-lg">{item.name}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ))}
            </div>
            <Link
              href="/shop?collection=exclusive"
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.2em] hover:bg-[#36332F] transition-colors"
            >
              View Exclusive Edit <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. New Arrivals */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#5F5A52]">
              Just Landed
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl mt-1.5 font-normal">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop?collection=new"
            className="editorial-link text-xs uppercase tracking-[0.18em] text-[#242424] inline-flex items-center gap-1.5"
          >
            View all new <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 6. Promotional Banner */}
      <section className="bg-[#D8C7AE]/45 border-y border-[#D8C7AE]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20 flex flex-col lg:flex-row items-center justify-between gap-8 text-center lg:text-left">
          <div className="max-w-xl">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#242424] mb-3">
              Private Launch Privilege
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal text-[#242424]">
              {promoBanner?.title || "The Warm Minimalist Edit"}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#36332F] leading-relaxed">
              {promoBanner?.subtitle ||
                "Enjoy 10% off your first curated order above ₹5,000 with code AURORA10."}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="px-6 py-3.5 bg-white border border-[#B89B62] text-xs tracking-[0.24em] font-medium">
              CODE: AURORA10
            </div>
            <Link
              href={promoBanner?.ctaHref || "/shop"}
              className="px-8 py-3.5 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.2em] hover:bg-[#36332F] transition-colors"
            >
              {promoBanner?.ctaLabel || "Shop Offer"}
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Why Choose Us */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              icon: Sparkles,
              title: "Curated Craftsmanship",
              desc: "Small-batch furniture and ceramics crafted from solid oak, travertine, and natural flax.",
            },
            {
              icon: Truck,
              title: "Insured Pan-India Delivery",
              desc: "Complimentary delivery above ₹5,000 with protective crating on stone & furniture.",
            },
            {
              icon: ShieldCheck,
              title: "Secure Verified Payments",
              desc: "UPI, Cards, NetBanking via Razorpay with server-side verification, plus COD.",
            },
            {
              icon: RotateCcw,
              title: "Effortless Support",
              desc: "Dedicated 7-day easy returns on decor & direct WhatsApp design concierge.",
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="p-7 bg-white border border-[#E2D9CA] flex flex-col gap-3"
              >
                <Icon className="w-5 h-5 text-[#9B7F4A] stroke-[1.4]" />
                <h3 className="font-serif text-2xl font-normal">{pillar.title}</h3>
                <p className="text-sm text-[#5F5A52] leading-relaxed">{pillar.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. Customer Testimonials */}
      <section className="bg-white border-y border-[#E2D9CA]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
          <div className="text-center max-w-xl mx-auto mb-14">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#5F5A52]">
              Client Reflections
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl mt-1.5 font-normal">
              Lives Shaped Calmly
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t) => (
              <blockquote
                key={t.author}
                className="p-8 bg-[#F5F1E8] border border-[#E2D9CA] flex flex-col justify-between gap-6"
              >
                <p className="font-serif text-xl leading-relaxed text-[#242424]">
                  “{t.quote}”
                </p>
                <footer className="text-xs uppercase tracking-[0.18em] text-[#5F5A52] pt-4 border-t border-[#D8C7AE]">
                  {t.author} &nbsp;·&nbsp; {t.city}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Instagram Gallery */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#5F5A52]">
              @auroraliving.in
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl mt-1.5 font-normal">
              From Our Homes to Yours
            </h2>
          </div>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="editorial-link text-xs uppercase tracking-[0.18em] inline-flex items-center gap-1.5"
          >
            <Instagram className="w-3.5 h-3.5" /> Follow on Instagram
          </a>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {igGallery.map((img, i) => (
            <a
              key={i}
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="group relative aspect-square overflow-hidden border border-[#E2D9CA] bg-white"
            >
              <img
                src={img.src}
                alt={img.alt}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-[#242424]/0 group-hover:bg-[#242424]/30 transition-colors flex items-center justify-center">
                <Instagram className="w-5 h-5 text-[#F5F1E8] opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 10. Newsletter Subscription */}
      <section className="bg-[#ECE5D8] border-t border-[#D8C7AE]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 py-20 text-center">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#9B7F4A] mb-3">
            The Aurora Journal
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-normal text-[#242424]">
            Receive quiet invitations.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#5F5A52] mb-10">
            Early access to limited stone editions, interior stories, and seasonal studio releases.
          </p>
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
