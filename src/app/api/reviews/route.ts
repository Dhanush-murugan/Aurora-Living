import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { reviewSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review" },
        { status: 400 }
      );
    }

    const session = await getSession();
    const product = await prisma.product.findUnique({ where: { id: parsed.data.productId } });
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    // Check if logged-in customer actually bought this product for verified badge
    let isVerified = false;
    if (session) {
      const bought = await prisma.orderItem.findFirst({
        where: {
          productId: product.id,
          order: { userId: session.userId, status: { not: "CANCELLED" } },
        },
      });
      isVerified = Boolean(bought);
    }

    const review = await prisma.review.create({
      data: {
        productId: product.id,
        userId: session?.userId || null,
        userName: session?.name || parsed.data.userName || "Aurora Guest",
        rating: parsed.data.rating,
        title: parsed.data.title,
        comment: parsed.data.comment,
        isVerified,
      },
    });

    const stats = await prisma.review.aggregate({
      where: { productId: product.id },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await prisma.product.update({
      where: { id: product.id },
      data: {
        ratingAvg: Number((stats._avg.rating || 0).toFixed(1)),
        reviewCount: stats._count.rating,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    console.error("Review POST error:", err);
    return NextResponse.json({ error: "Failed to submit review." }, { status: 500 });
  }
}
