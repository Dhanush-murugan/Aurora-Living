import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { price: "asc" } },
        reviews: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!product || !product.isActive) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    // Increment view counter silently
    prisma.product
      .update({
        where: { id: product.id },
        data: { viewCount: { increment: 1 } },
      })
      .catch(() => {});

    // Related products (same category)
    const related = await prisma.product.findMany({
      where: {
        isActive: true,
        categoryId: product.categoryId,
        id: { not: product.id },
      },
      take: 4,
      orderBy: { soldCount: "desc" },
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { price: "asc" } },
      },
    });

    // Recommended products (other categories, best sellers)
    const recommended = await prisma.product.findMany({
      where: {
        isActive: true,
        categoryId: { not: product.categoryId },
        isBestSeller: true,
      },
      take: 4,
      orderBy: { soldCount: "desc" },
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { price: "asc" } },
      },
    });

    return NextResponse.json({ product, related, recommended });
  } catch (err) {
    console.error("Product detail error:", err);
    return NextResponse.json({ error: "Failed to load product." }, { status: 500 });
  }
}
