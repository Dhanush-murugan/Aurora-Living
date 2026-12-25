import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateCouponDiscount } from "@/lib/pricing";

export async function POST(req: Request) {
  try {
    const { code, subtotal } = await req.json();
    const normalized = String(code || "").trim().toUpperCase();
    if (!normalized) {
      return NextResponse.json({ error: "Please enter a coupon code." }, { status: 400 });
    }

    const coupon = await prisma.coupon.findUnique({ where: { code: normalized } });
    if (!coupon) {
      return NextResponse.json({ error: "Coupon code not found." }, { status: 404 });
    }

    const result = calculateCouponDiscount(Number(subtotal || 0), coupon);
    if (!result.valid) {
      return NextResponse.json({ error: result.message }, { status: 400 });
    }

    return NextResponse.json({
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountAmount: result.discount,
      },
    });
  } catch (err) {
    console.error("Coupon validate error:", err);
    return NextResponse.json({ error: "Could not validate coupon." }, { status: 500 });
  }
}
