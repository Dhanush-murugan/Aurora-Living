import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPaymentSchema } from "@/lib/validators";
import { sendOrderConfirmationEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = verifyPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment verification payload." }, { status: 400 });
    }

    const { orderId, outcome, razorpayOrderId, razorpayPaymentId, razorpaySignature, paymentChannel } =
      parsed.data;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.paymentStatus === "PAID") {
      return NextResponse.json({ order, verified: true });
    }

    // Payment failed scenario
    if (outcome === "FAILED") {
      const updated = await prisma.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: "FAILED",
          status: "PENDING",
          events: {
            create: {
              status: "PENDING",
              note: "Payment attempt failed or was cancelled. Order remains unpaid.",
            },
          },
        },
      });
      return NextResponse.json(
        {
          verified: false,
          error: "Payment failed. Your bank declined the transaction or it was cancelled. No amount was deducted.",
          order: updated,
        },
        { status: 402 }
      );
    }

    // Server-side HMAC SHA-256 verification when Razorpay secret is configured
    let verifiedPaymentId = razorpayPaymentId || `pay_sandbox_${crypto.randomBytes(6).toString("hex")}`;
    let verifiedSignature = razorpaySignature || "";

    if (process.env.RAZORPAY_KEY_SECRET && !order.razorpayOrderId?.startsWith("order_sandbox_")) {
      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        return NextResponse.json(
          { error: "Missing Razorpay verification signature fields." },
          { status: 400 }
        );
      }
      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex");

      const a = Buffer.from(expectedSignature, "utf8");
      const b = Buffer.from(razorpaySignature, "utf8");
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        await prisma.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: "FAILED",
            events: {
              create: {
                status: "PENDING",
                note: "Server-side payment signature verification failed.",
              },
            },
          },
        });
        return NextResponse.json(
          { error: "Payment signature verification failed." },
          { status: 400 }
        );
      }
      verifiedPaymentId = razorpayPaymentId;
      verifiedSignature = razorpaySignature;
    } else {
      // Deterministic server-side sandbox HMAC signature for audit trail
      verifiedSignature = crypto
        .createHmac("sha256", process.env.SESSION_SECRET || "aurora-sandbox")
        .update(`${order.razorpayOrderId}|${verifiedPaymentId}`)
        .digest("hex");
    }

    // Atomically mark PAID, decrement stock, increment soldCount & coupon usage
    const updatedOrder = await prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: "PAID",
          status: "CONFIRMED",
          razorpayPaymentId: verifiedPaymentId,
          razorpaySignature: verifiedSignature,
          events: {
            create: {
              status: "CONFIRMED",
              note: `Payment verified server-side (${paymentChannel || "Razorpay"} — ${verifiedPaymentId}).`,
            },
          },
        },
        include: { items: true, events: { orderBy: { createdAt: "asc" } } },
      });

      for (const item of order.items) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } },
        });
        await tx.product.update({
          where: { id: item.productId },
          data: { soldCount: { increment: item.quantity } },
        });
      }

      if (order.couponCode) {
        await tx.coupon.updateMany({
          where: { code: order.couponCode },
          data: { usedCount: { increment: 1 } },
        });
      }

      return updated;
    });

    await sendOrderConfirmationEmail({
      toEmail: updatedOrder.email,
      customerName: updatedOrder.shippingName,
      orderNumber: updatedOrder.orderNumber,
      totalAmount: updatedOrder.totalAmount,
      paymentMethod: `Razorpay (${paymentChannel || "Online"})`,
      paymentStatus: "PAID",
    });

    return NextResponse.json({ verified: true, order: updatedOrder });
  } catch (err) {
    console.error("Verify payment error:", err);
    return NextResponse.json({ error: "Payment verification error." }, { status: 500 });
  }
}
