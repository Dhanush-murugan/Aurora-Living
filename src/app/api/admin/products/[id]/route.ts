import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { adminProductSchema } from "@/lib/validators";

function handleAuthError(err: unknown) {
  if (err instanceof Error && err.message === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (err instanceof Error && err.message === "FORBIDDEN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  console.error("Admin product [id] error:", err);
  return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = adminProductSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          ...(d.name !== undefined ? { name: d.name } : {}),
          ...(d.subtitle !== undefined ? { subtitle: d.subtitle } : {}),
          ...(d.description !== undefined ? { description: d.description } : {}),
          ...(d.materials !== undefined ? { materials: d.materials } : {}),
          ...(d.dimensions !== undefined ? { dimensions: d.dimensions } : {}),
          ...(d.careInstructions !== undefined ? { careInstructions: d.careInstructions } : {}),
          ...(d.categoryId !== undefined ? { categoryId: d.categoryId } : {}),
          ...(d.basePrice !== undefined ? { basePrice: d.basePrice } : {}),
          ...(d.discountPrice !== undefined
            ? { discountPrice: d.discountPrice && d.discountPrice > 0 ? d.discountPrice : null }
            : {}),
          ...(d.isBestSeller !== undefined ? { isBestSeller: d.isBestSeller } : {}),
          ...(d.isNewArrival !== undefined ? { isNewArrival: d.isNewArrival } : {}),
          ...(d.isFeatured !== undefined ? { isFeatured: d.isFeatured } : {}),
          ...(d.isExclusive !== undefined ? { isExclusive: d.isExclusive } : {}),
          ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
        },
      });

      if (d.images && d.images.length > 0) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({
          data: d.images.map((img, i) => ({
            productId: id,
            url: img.url,
            alt: img.alt || d.name || "Aurora Living product",
            sortOrder: i,
          })),
        });
      }

      if (d.variants && d.variants.length > 0) {
        for (const v of d.variants) {
          if (v.id) {
            await tx.productVariant.update({
              where: { id: v.id },
              data: {
                sku: v.sku.toUpperCase(),
                size: v.size,
                colorName: v.colorName,
                colorHex: v.colorHex,
                price: v.price,
                stock: v.stock,
              },
            });
          } else {
            await tx.productVariant.create({
              data: {
                productId: id,
                sku: v.sku.toUpperCase(),
                size: v.size,
                colorName: v.colorName,
                colorHex: v.colorHex,
                price: v.price,
                stock: v.stock,
              },
            });
          }
        }
      }

      return tx.product.findUnique({
        where: { id },
        include: { category: true, images: true, variants: true },
      });
    });

    return NextResponse.json({ product: updated });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    // Soft-delete if referenced by historical orders, otherwise hard delete
    const orderedCount = await prisma.orderItem.count({ where: { productId: id } });
    if (orderedCount > 0) {
      await prisma.product.update({ where: { id }, data: { isActive: false } });
      return NextResponse.json({
        success: true,
        softDeleted: true,
        message: "Product archived because it is linked to historical orders.",
      });
    }
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleAuthError(err);
  }
}
