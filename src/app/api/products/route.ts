import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const collection = searchParams.get("collection")?.trim() || "";
    const sort = searchParams.get("sort")?.trim() || "popular";
    const minPrice = Number(searchParams.get("minPrice") || 0);
    const maxPrice = Number(searchParams.get("maxPrice") || 0);
    const bestSellers = searchParams.get("bestSellers") === "true";
    const newArrivals = searchParams.get("newArrivals") === "true";
    const limit = Math.min(Number(searchParams.get("limit") || 50), 100);

    const where: Prisma.ProductWhereInput = { isActive: true };

    if (q) {
      where.OR = [
        { name: { contains: q } },
        { subtitle: { contains: q } },
        { description: { contains: q } },
        { materials: { contains: q } },
      ];
    }

    if (category && category !== "all") {
      where.category = { slug: category };
    }

    if (collection === "exclusive") {
      where.isExclusive = true;
    } else if (collection === "bestsellers" || bestSellers) {
      where.isBestSeller = true;
    } else if (collection === "new" || newArrivals) {
      where.isNewArrival = true;
    }

    if (minPrice > 0 || maxPrice > 0) {
      where.basePrice = {};
      if (minPrice > 0) where.basePrice.gte = minPrice;
      if (maxPrice > 0) where.basePrice.lte = maxPrice;
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput = { soldCount: "desc" };
    if (sort === "price_asc") orderBy = { basePrice: "asc" };
    else if (sort === "price_desc") orderBy = { basePrice: "desc" };
    else if (sort === "newest") orderBy = { createdAt: "desc" };
    else if (sort === "rating") orderBy = { ratingAvg: "desc" };

    const products = await prisma.product.findMany({
      where,
      orderBy,
      take: limit,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { price: "asc" } },
      },
    });

    return NextResponse.json({ products });
  } catch (err) {
    console.error("Products GET error:", err);
    return NextResponse.json({ error: "Failed to load products." }, { status: 500 });
  }
}
