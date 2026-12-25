import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { adminProductSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";

function handleAuthError(err: unknown) {
  if (err instanceof Error && err.message === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (err instanceof Error && err.message === "FORBIDDEN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  console.error("Admin products error:", err);
  return NextResponse.json({ error: "Failed to process product request." }, { status: 500 });
}

export async function GET() {
  try {
    await requireAdmin();
    const products = await prisma.product.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: true,
      },
    });
    return NextResponse.json({ products });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = adminProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product payload." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    let slug = slugify(d.name);
    const exists = await prisma.product.findUnique({ where: { slug } });
    if (exists) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const product = await prisma.product.create({
      data: {
        name: d.name,
        slug,
        subtitle: d.subtitle,
        description: d.description,
        materials: d.materials,
        dimensions: d.dimensions,
        careInstructions: d.careInstructions,
        categoryId: d.categoryId,
        basePrice: d.basePrice,
        discountPrice: d.discountPrice && d.discountPrice > 0 ? d.discountPrice : null,
        isBestSeller: d.isBestSeller,
        isNewArrival: d.isNewArrival,
        isFeatured: d.isFeatured,
        isExclusive: d.isExclusive,
        isActive: d.isActive,
        images: {
          create: d.images.map((img, i) => ({
            url: img.url,
            alt: img.alt || d.name,
            sortOrder: i,
          })),
        },
        variants: {
          create: d.variants.map((v) => ({
            sku: v.sku.toUpperCase(),
            size: v.size,
            colorName: v.colorName,
            colorHex: v.colorHex,
            price: v.price,
            stock: v.stock,
          })),
        },
      },
      include: { category: true, images: true, variants: true },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    return handleAuthError(err);
  }
}
