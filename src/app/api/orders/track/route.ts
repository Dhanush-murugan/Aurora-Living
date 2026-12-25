import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderNumber = searchParams.get("orderNumber")?.trim().toUpperCase();
  const email = searchParams.get("email")?.trim().toLowerCase();

  if (!orderNumber) {
    return NextResponse.json({ error: "Please enter your order number." }, { status: 400 });
  }

  const session = await getSession();
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
      events: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "No order found with that order number." }, { status: 404 });
  }

  const isOwner = session && (session.role === "ADMIN" || order.userId === session.userId);
  const emailMatches = email && order.email.toLowerCase() === email;

  if (!isOwner && !emailMatches) {
    return NextResponse.json(
      { error: "Please enter the email address associated with this order." },
      { status: 403 }
    );
  }

  return NextResponse.json({
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      totalAmount: order.totalAmount,
      shippingCity: order.shippingCity,
      shippingState: order.shippingState,
      trackingNumber: order.trackingNumber,
      estimatedDelivery: order.estimatedDelivery,
      createdAt: order.createdAt,
      items: order.items,
      events: order.events,
    },
  });
}
