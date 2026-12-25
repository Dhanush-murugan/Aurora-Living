import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function handleAuthError(err: unknown) {
  if (err instanceof Error && err.message === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (err instanceof Error && err.message === "FORBIDDEN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  console.error("Admin API error:", err);
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}

export async function GET() {
  try {
    await requireAdmin();

    const [
      orders,
      totalCustomers,
      totalProducts,
      lowStockVariants,
      bestSellingProducts,
      emailLogs,
      messages,
      newsletterCount,
    ] = await Promise.all([
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        include: { items: true },
      }),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.productVariant.findMany({
        where: { stock: { lte: 4 } },
        include: {
          product: { select: { id: true, name: true, slug: true } },
        },
        orderBy: { stock: "asc" },
      }),
      prisma.product.findMany({
        where: { isActive: true },
        orderBy: { soldCount: "desc" },
        take: 6,
        select: {
          id: true,
          name: true,
          soldCount: true,
          basePrice: true,
          discountPrice: true,
          category: { select: { name: true } },
        },
      }),
      prisma.emailLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
      prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
      prisma.newsletterSubscriber.count(),
    ]);

    const nonCancelled = orders.filter((o) => o.status !== "CANCELLED");
    const totalRevenue = nonCancelled.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.status === "PENDING" || o.status === "PROCESSING").length;
    const completedOrders = orders.filter((o) => o.status === "DELIVERED").length;

    // Build Monthly Sales series (last 6 months)
    const monthlyMap = new Map<string, { month: string; revenue: number; orders: number }>();
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-IN", { month: "short" });
      monthlyMap.set(key, { month: label, revenue: 0, orders: 0 });
    }
    for (const o of nonCancelled) {
      const d = new Date(o.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const entry = monthlyMap.get(key);
      if (entry) {
        entry.revenue += o.totalAmount;
        entry.orders += 1;
      }
    }

    // Build Weekly Sales series (last 4 weeks)
    const weeklySales = [3, 2, 1, 0].map((weeksAgo) => {
      const end = new Date(now.getTime() - weeksAgo * 7 * 86400000);
      const start = new Date(end.getTime() - 7 * 86400000);
      const weekOrders = nonCancelled.filter((o) => {
        const dt = new Date(o.createdAt);
        return dt >= start && dt <= end;
      });
      return {
        week: weeksAgo === 0 ? "This Week" : `${weeksAgo}w ago`,
        revenue: weekOrders.reduce((s, o) => s + o.totalAmount, 0),
        orders: weekOrders.length,
      };
    });

    return NextResponse.json({
      kpis: {
        totalRevenue,
        totalOrders,
        totalCustomers,
        totalProducts,
        pendingOrders,
        completedOrders,
        newsletterCount,
        lowStockCount: lowStockVariants.length,
      },
      monthlySales: Array.from(monthlyMap.values()),
      weeklySales,
      bestSellingProducts: bestSellingProducts.map((p) => ({
        name: p.name.length > 20 ? `${p.name.slice(0, 20)}…` : p.name,
        fullName: p.name,
        category: p.category.name,
        sold: p.soldCount,
        revenue: (p.discountPrice ?? p.basePrice) * p.soldCount,
      })),
      lowStockVariants,
      recentOrders: orders.slice(0, 6),
      emailLogs,
      messages,
    });
  } catch (err) {
    return handleAuthError(err);
  }
}
