import crypto from "crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkoutSchema } from "@/lib/validators";
import { calculateCouponDiscount, calculateOrderTotals } from "@/lib/pricing";
import { generateOrderNumber, generateTrackingNumber } from "@/lib/utils";
import { sendOrderConfirmationEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout details." },
        { status: 400 }
      );
    }

    const session = await getSession();
    const data = parsed.data;

    // Fetch authoritative prices & stock from DB (NEVER trust client prices!)
    const variantIds = data.items.map((i) => i.variantId);
    const dbVariants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds } },
      include: {
        product: {
          include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
        },
      },
    });

    const variantMap = new Map(dbVariants.map((v) => [v.id, v]));
    const orderItemsData: Array<{
      productId: string;
      variantId: string;
      productName: string;
      variantLabel: string;
      imageUrl: string;
      unitPrice: number;
      quantity: number;
      lineTotal: number;
    }> = [];

    let subtotal = 0;
    for (const item of data.items) {
      const variant = variantMap.get(item.variantId);
      if (!variant || !variant.product.isActive) {
        return NextResponse.json(
          { error: "One or more selected products are no longer available." },
          { status: 400 }
        );
      }
      if (variant.stock < item.quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for ${variant.product.name} (${variant.colorName}, ${variant.size}). Only ${variant.stock} left.`,
          },
          { status: 409 }
        );
      }

      const lineTotal = variant.price * item.quantity;
      subtotal += lineTotal;
      orderItemsData.push({
        productId: variant.productId,
        variantId: variant.id,
        productName: variant.product.name,
        variantLabel: `${variant.colorName} / ${variant.size}`,
        imageUrl: variant.product.images[0]?.url || "/images/cat-decor.png",
        unitPrice: variant.price,
        quantity: item.quantity,
        lineTotal,
      });
    }

    // Server-side coupon validation & recalculation
    let discountAmount = 0;
    let appliedCouponCode: string | null = null;
    if (data.couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: data.couponCode.toUpperCase() },
      });
      if (!coupon) {
        return NextResponse.json({ error: "Invalid coupon code." }, { status: 400 });
      }
      const check = calculateCouponDiscount(subtotal, coupon);
      if (!check.valid) {
        return NextResponse.json({ error: check.message }, { status: 400 });
      }
      discountAmount = check.discount;
      appliedCouponCode = coupon.code;
    }

    const totals = calculateOrderTotals(subtotal, discountAmount);
    const orderNumber = generateOrderNumber();
    const trackingNumber = generateTrackingNumber();

    // Create Razorpay order if real keys are present; otherwise generate sandbox order id
    let razorpayOrderId: string | null = null;
    let paymentMode: "LIVE" | "SANDBOX" = "SANDBOX";

    if (data.paymentMethod === "RAZORPAY") {
      if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
        try {
          const auth = Buffer.from(
            `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
          ).toString("base64");
          const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
            method: "POST",
            headers: {
              Authorization: `Basic ${auth}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              amount: totals.totalAmount * 100, // paise
              currency: "INR",
              receipt: orderNumber,
            }),
          });
          if (rzpRes.ok) {
            const rzpData = await rzpRes.json();
            razorpayOrderId = rzpData.id;
            paymentMode = "LIVE";
          } else {
            return NextResponse.json(
              { error: "Unable to initiate Razorpay payment order." },
              { status: 502 }
            );
          }
        } catch {
          return NextResponse.json(
            { error: "Payment gateway unreachable. Please try again or use Cash on Delivery." },
            { status: 502 }
          );
        }
      } else {
        razorpayOrderId = `order_sandbox_${crypto.randomBytes(6).toString("hex")}`;
        paymentMode = "SANDBOX";
      }
    }

    // Create Order inside transaction
    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          userId: session?.userId || null,
          email: data.email.toLowerCase(),
          status: data.paymentMethod === "COD" ? "CONFIRMED" : "PENDING",
          paymentMethod: data.paymentMethod,
          paymentStatus: "PENDING",
          subtotal: totals.subtotal,
          discountAmount: totals.discountAmount,
          taxAmount: totals.taxAmount,
          shippingAmount: totals.shippingAmount,
          totalAmount: totals.totalAmount,
          couponCode: appliedCouponCode,
          shippingName: data.shippingName,
          shippingPhone: data.shippingPhone,
          shippingLine1: data.shippingLine1,
          shippingLine2: data.shippingLine2 || null,
          shippingCity: data.shippingCity,
          shippingState: data.shippingState,
          shippingPostal: data.shippingPostal,
          notes: data.notes || null,
          razorpayOrderId,
          trackingNumber,
          estimatedDelivery: "5–7 business days",
          items: { create: orderItemsData },
          events: {
            create: [
              {
                status: data.paymentMethod === "COD" ? "CONFIRMED" : "PENDING",
                note:
                  data.paymentMethod === "COD"
                    ? "Cash on Delivery order confirmed."
                    : "Awaiting Razorpay payment verification.",
              },
            ],
          },
        },
        include: { items: true },
      });

      // For COD, decrement stock & bump coupon/sold counters immediately
      if (data.paymentMethod === "COD") {
        for (const item of orderItemsData) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { decrement: item.quantity } },
          });
          await tx.product.update({
            where: { id: item.productId },
            data: { soldCount: { increment: item.quantity } },
          });
        }
        if (appliedCouponCode) {
          await tx.coupon.update({
            where: { code: appliedCouponCode },
            data: { usedCount: { increment: 1 } },
          });
        }
      }

      return created;
    });

    if (data.paymentMethod === "COD") {
      await sendOrderConfirmationEmail({
        toEmail: order.email,
        customerName: order.shippingName,
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
        paymentMethod: "Cash on Delivery",
        paymentStatus: "Pending on Delivery",
      });
    }

    return NextResponse.json(
      {
        order: {
          id: order.id,
          orderNumber: order.orderNumber,
          totalAmount: order.totalAmount,
          subtotal: order.subtotal,
          discountAmount: order.discountAmount,
          taxAmount: order.taxAmount,
          shippingAmount: order.shippingAmount,
          status: order.status,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          razorpayOrderId: order.razorpayOrderId,
        },
        paymentMode,
        razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || null,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json({ error: "Failed to create order." }, { status: 500 });
  }
}
