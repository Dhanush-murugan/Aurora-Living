"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Tag,
  BarChart3,
  ArrowLeft,
  AlertTriangle,
  Plus,
  Trash2,
  Edit3,
  LogOut,
  Mail,
  Download,
  X,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR } from "@/lib/pricing";
import { formatDate } from "@/lib/utils";
import type { CategoryDTO, ProductDTO } from "@/types";

type Tab = "overview" | "products" | "orders" | "customers" | "marketing" | "reports";

interface OverviewData {
  kpis: {
    totalRevenue: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    pendingOrders: number;
    completedOrders: number;
    newsletterCount: number;
    lowStockCount: number;
  };
  monthlySales: Array<{ month: string; revenue: number; orders: number }>;
  weeklySales: Array<{ week: string; revenue: number; orders: number }>;
  bestSellingProducts: Array<{
    name: string;
    fullName: string;
    category: string;
    sold: number;
    revenue: number;
  }>;
  lowStockVariants: Array<{
    id: string;
    sku: string;
    size: string;
    colorName: string;
    stock: number;
    product: { id: string; name: string; slug: string };
  }>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    shippingName: string;
    totalAmount: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
  }>;
  emailLogs: Array<{
    id: string;
    toEmail: string;
    subject: string;
    status: string;
    orderNumber: string | null;
    createdAt: string;
  }>;
  messages: Array<{
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    createdAt: string;
  }>;
}

interface AdminOrder {
  id: string;
  orderNumber: string;
  email: string;
  shippingName: string;
  shippingPhone: string;
  shippingLine1: string;
  shippingCity: string;
  shippingState: string;
  shippingPostal: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  totalAmount: number;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    variantLabel: string;
    quantity: number;
    lineTotal: number;
  }>;
}

interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  orders: Array<{
    id: string;
    orderNumber: string;
    totalAmount: number;
    status: string;
    createdAt: string;
  }>;
}

interface AdminCoupon {
  id: string;
  code: string;
  description: string;
  discountType: string;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
}

interface AdminBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  placement: string;
  isActive: boolean;
}

export default function AdminPage() {
  const router = useRouter();
  const { user, authLoading, logout, showToast } = useStore();
  const [tab, setTab] = useState<Tab>("overview");

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [banners, setBanners] = useState<AdminBanner[]>([]);
  const [loading, setLoading] = useState(true);

  // Product modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState({
    name: "",
    subtitle: "",
    description: "",
    materials: "Solid oak and natural linen",
    dimensions: "Standard studio dimensions",
    careInstructions: "Wipe with a soft dry cloth",
    categoryId: "",
    basePrice: "12500",
    discountPrice: "",
    imageUrl: "/images/cat-decor.png",
    sku: "",
    size: "Standard",
    colorName: "Warm Ivory",
    colorHex: "#F5F1E8",
    stock: "10",
    isBestSeller: false,
    isNewArrival: true,
    isExclusive: false,
  });

  // Coupon form
  const [couponForm, setCouponForm] = useState({
    code: "",
    description: "",
    discountType: "PERCENT" as "PERCENT" | "FIXED",
    discountValue: "10",
    minOrderAmount: "5000",
    maxDiscount: "3000",
    usageLimit: "100",
  });

  // Banner form
  const [bannerForm, setBannerForm] = useState({
    title: "",
    subtitle: "",
    ctaLabel: "Explore Now",
    ctaHref: "/shop",
    imageUrl: "/images/promo-collection.png",
    placement: "PROMO" as "HERO" | "PROMO" | "COLLECTION",
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, prRes, catRes, ordRes, cuRes, cpRes, bnRes] = await Promise.all([
        fetch("/api/admin/overview"),
        fetch("/api/admin/products"),
        fetch("/api/categories"),
        fetch("/api/admin/orders"),
        fetch("/api/admin/customers"),
        fetch("/api/admin/coupons"),
        fetch("/api/admin/banners"),
      ]);
      if (ovRes.ok) setOverview(await ovRes.json());
      if (prRes.ok) setProducts((await prRes.json()).products || []);
      if (catRes.ok) {
        const cats = (await catRes.json()).categories || [];
        setCategories(cats);
        if (cats[0]) {
          setProdForm((prev) => (prev.categoryId ? prev : { ...prev, categoryId: cats[0].id }));
        }
      }
      if (ordRes.ok) setOrders((await ordRes.json()).orders || []);
      if (cuRes.ok) setCustomers((await cuRes.json()).customers || []);
      if (cpRes.ok) setCoupons((await cpRes.json()).coupons || []);
      if (bnRes.ok) setBanners((await bnRes.json()).banners || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "ADMIN") {
      loadAll();
    }
  }, [user, loadAll]);

  // Access Gate (Frontend UX; APIs are independently server-side RBAC protected!)
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F1E8] text-sm text-[#5F5A52]">
        Verifying admin session...
      </div>
    );
  }

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F1E8] px-5">
        <div className="max-w-md w-full bg-white border border-[#E2D9CA] p-10 text-center space-y-5">
          <ShieldAlert className="w-10 h-10 text-[#9B7F4A] mx-auto stroke-[1.3]" />
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">
            Protected Route
          </p>
          <h1 className="font-serif text-3xl font-normal">Admin Access Required</h1>
          <p className="text-sm text-[#5F5A52]">
            This workspace is restricted to Aurora Living administrators. Server-side RBAC protects all admin APIs.
          </p>
          <div className="p-3.5 bg-[#F5F1E8] border border-[#D8C7AE] text-xs text-left space-y-1">
            <p className="font-medium text-[#242424]">Demo Admin Credentials:</p>
            <p>Email: <code>admin@auroraliving.in</code></p>
            <p>Password: <code>Admin@123</code></p>
          </div>
          <div className="flex flex-col gap-2.5 pt-2">
            <Link
              href="/login"
              className="w-full py-3 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.2em]"
            >
              Sign In as Admin
            </Link>
            <Link
              href="/"
              className="w-full py-2.5 border border-[#E2D9CA] text-xs uppercase tracking-[0.18em] text-[#5F5A52]"
            >
              Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const openCreateProduct = () => {
    setEditingProductId(null);
    setProdForm({
      name: "",
      subtitle: "",
      description: "",
      materials: "Solid oak and natural linen",
      dimensions: "Standard studio dimensions",
      careInstructions: "Wipe with a soft dry cloth",
      categoryId: categories[0]?.id || "",
      basePrice: "12500",
      discountPrice: "",
      imageUrl: "/images/cat-decor.png",
      sku: `AL-${Math.floor(1000 + Math.random() * 9000)}`,
      size: "Standard",
      colorName: "Warm Ivory",
      colorHex: "#F5F1E8",
      stock: "10",
      isBestSeller: false,
      isNewArrival: true,
      isExclusive: false,
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (p: ProductDTO) => {
    const v = p.variants[0];
    setEditingProductId(p.id);
    setProdForm({
      name: p.name,
      subtitle: p.subtitle,
      description: p.description,
      materials: p.materials,
      dimensions: p.dimensions,
      careInstructions: p.careInstructions,
      categoryId: p.categoryId,
      basePrice: String(p.basePrice),
      discountPrice: p.discountPrice ? String(p.discountPrice) : "",
      imageUrl: p.images[0]?.url || "/images/cat-decor.png",
      sku: v?.sku || `AL-${Date.now().toString().slice(-4)}`,
      size: v?.size || "Standard",
      colorName: v?.colorName || "Warm Ivory",
      colorHex: v?.colorHex || "#F5F1E8",
      stock: String(v?.stock ?? 0),
      isBestSeller: p.isBestSeller,
      isNewArrival: p.isNewArrival,
      isExclusive: p.isExclusive,
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const editingProduct = editingProductId
      ? products.find((p) => p.id === editingProductId)
      : null;

    const payload = {
      name: prodForm.name,
      subtitle: prodForm.subtitle,
      description: prodForm.description,
      materials: prodForm.materials,
      dimensions: prodForm.dimensions,
      careInstructions: prodForm.careInstructions,
      categoryId: prodForm.categoryId,
      basePrice: Number(prodForm.basePrice),
      discountPrice: prodForm.discountPrice ? Number(prodForm.discountPrice) : null,
      isBestSeller: prodForm.isBestSeller,
      isNewArrival: prodForm.isNewArrival,
      isFeatured: true,
      isExclusive: prodForm.isExclusive,
      isActive: true,
      images: [{ url: prodForm.imageUrl, alt: prodForm.name }],
      variants: [
        {
          id: editingProduct?.variants[0]?.id,
          sku: prodForm.sku,
          size: prodForm.size,
          colorName: prodForm.colorName,
          colorHex: prodForm.colorHex,
          price: prodForm.discountPrice
            ? Number(prodForm.discountPrice)
            : Number(prodForm.basePrice),
          stock: Number(prodForm.stock),
        },
      ],
    };

    const res = await fetch(
      editingProductId ? `/api/admin/products/${editingProductId}` : "/api/admin/products",
      {
        method: editingProductId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Could not save product.", "error");
      return;
    }
    showToast(editingProductId ? "Product updated." : "Product created.");
    setProductModalOpen(false);
    loadAll();
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Delete or archive this product?")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
      showToast(data.message || "Product deleted.", "info");
      loadAll();
    }
  };

  const handleOrderStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(`Order marked ${status}.`);
      loadAll();
    }
  };

  const handleToggleCustomer = async (id: string, isActive: boolean) => {
    const res = await fetch(`/api/admin/customers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    });
    if (res.ok) {
      showToast(isActive ? "Customer reactivated." : "Customer suspended.", "info");
      loadAll();
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: couponForm.code,
        description: couponForm.description,
        discountType: couponForm.discountType,
        discountValue: Number(couponForm.discountValue),
        minOrderAmount: Number(couponForm.minOrderAmount),
        maxDiscount: couponForm.maxDiscount ? Number(couponForm.maxDiscount) : null,
        usageLimit: Number(couponForm.usageLimit),
        isActive: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Could not create coupon.", "error");
      return;
    }
    showToast(`Coupon ${data.coupon.code} created.`);
    setCouponForm({
      code: "",
      description: "",
      discountType: "PERCENT",
      discountValue: "10",
      minOrderAmount: "5000",
      maxDiscount: "3000",
      usageLimit: "100",
    });
    loadAll();
  };

  const handleToggleCoupon = async (id: string, isActive: boolean) => {
    await fetch(`/api/admin/coupons/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    });
    loadAll();
  };

  const handleDeleteCoupon = async (id: string) => {
    await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
    showToast("Coupon deleted.", "info");
    loadAll();
  };

  const handleCreateBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...bannerForm, isActive: true, sortOrder: banners.length + 1 }),
    });
    if (res.ok) {
      showToast("Promotional banner created.");
      setBannerForm({
        title: "",
        subtitle: "",
        ctaLabel: "Explore Now",
        ctaHref: "/shop",
        imageUrl: "/images/promo-collection.png",
        placement: "PROMO",
      });
      loadAll();
    }
  };

  const handleExportOrdersCSV = () => {
    const header = "OrderNumber,Customer,Email,Status,PaymentMethod,PaymentStatus,TotalINR,Date\n";
    const rows = orders
      .map(
        (o) =>
          `${o.orderNumber},"${o.shippingName}",${o.email},${o.status},${o.paymentMethod},${o.paymentStatus},${o.totalAmount},${o.createdAt}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aurora-living-orders.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const navItems: Array<{ key: Tab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "products", label: "Products", icon: Package },
    { key: "orders", label: "Orders", icon: ShoppingBag },
    { key: "customers", label: "Customers", icon: Users },
    { key: "marketing", label: "Marketing", icon: Tag },
    { key: "reports", label: "Reports", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F5F1E8]">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#242424] text-[#F5F1E8] flex flex-col justify-between shrink-0">
        <div>
          <div className="px-6 py-6 border-b border-[#36332F]">
            <Link href="/" className="font-serif text-xl tracking-[0.18em] uppercase">
              Aurora Living
            </Link>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#D8C7AE] mt-1">
              Studio Admin Console
            </p>
          </div>
          <nav className="p-4 flex lg:flex-col gap-1.5 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`px-4 py-2.5 text-left text-xs uppercase tracking-[0.16em] flex items-center gap-3 whitespace-nowrap transition-colors ${
                    active
                      ? "bg-[#B89B62] text-[#242424] font-medium"
                      : "text-[#D8C7AE] hover:bg-[#36332F]"
                  }`}
                >
                  <Icon className="w-4 h-4 stroke-[1.6]" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#36332F] flex lg:flex-col gap-2">
          <Link
            href="/"
            className="px-4 py-2.5 text-xs uppercase tracking-[0.16em] text-[#D8C7AE] hover:bg-[#36332F] flex items-center gap-2.5"
          >
            <ArrowLeft className="w-4 h-4" /> Storefront
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/");
            }}
            className="px-4 py-2.5 text-xs uppercase tracking-[0.16em] text-[#D8C7AE] hover:bg-[#36332F] flex items-center gap-2.5 text-left"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 p-5 sm:p-8 lg:p-10 overflow-x-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2D9CA] pb-5 mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">
              {tab === "overview" ? "Executive Summary" : "Management Console"}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl mt-1 capitalize font-normal">
              {tab}
            </h1>
          </div>
          {tab === "products" && (
            <button
              type="button"
              onClick={openCreateProduct}
              className="px-5 py-2.5 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.18em] inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          )}
          {tab === "reports" && (
            <button
              type="button"
              onClick={handleExportOrdersCSV}
              className="px-5 py-2.5 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.18em] inline-flex items-center gap-2"
            >
              <Download className="w-4 h-4" /> Export Orders CSV
            </button>
          )}
        </div>

        {loading && !overview ? (
          <p className="text-sm text-[#5F5A52]">Loading studio analytics...</p>
        ) : null}

        {/* OVERVIEW */}
        {tab === "overview" && overview && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              {[
                { label: "Total Revenue", val: formatINR(overview.kpis.totalRevenue) },
                { label: "Total Orders", val: overview.kpis.totalOrders },
                { label: "Customers", val: overview.kpis.totalCustomers },
                { label: "Products", val: overview.kpis.totalProducts },
                { label: "Pending", val: overview.kpis.pendingOrders },
                { label: "Completed", val: overview.kpis.completedOrders },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white border border-[#E2D9CA] p-5">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#5F5A52]">
                    {kpi.label}
                  </p>
                  <p className="font-serif text-2xl sm:text-3xl mt-2 tabular-nums">
                    {kpi.val}
                  </p>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <div className="bg-white border border-[#E2D9CA] p-6">
                <h2 className="font-serif text-2xl mb-4">Monthly Revenue (INR)</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={overview.monthlySales}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2D9CA" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#5F5A52" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#5F5A52" }} />
                      <Tooltip formatter={(v: number) => formatINR(v)} />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#242424"
                        fill="#D8C7AE"
                        fillOpacity={0.55}
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white border border-[#E2D9CA] p-6">
                <h2 className="font-serif text-2xl mb-4">Best Selling Units</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={overview.bestSellingProducts}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2D9CA" />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#5F5A52" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#5F5A52" }} />
                      <Tooltip />
                      <Bar dataKey="sold" fill="#B89B62" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Low Stock Alerts + Email Logs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-[#E2D9CA] p-6">
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle className="w-4 h-4 text-[#9B7F4A]" />
                  <h2 className="font-serif text-2xl">
                    Low Stock Alerts ({overview.lowStockVariants.length})
                  </h2>
                </div>
                {overview.lowStockVariants.length === 0 ? (
                  <p className="text-sm text-[#5F5A52]">All SKUs are comfortably stocked.</p>
                ) : (
                  <ul className="divide-y divide-[#E2D9CA] text-sm">
                    {overview.lowStockVariants.map((v) => (
                      <li key={v.id} className="py-3 flex items-center justify-between gap-2">
                        <div>
                          <p className="font-medium">{v.product.name}</p>
                          <p className="text-xs text-[#5F5A52]">
                            {v.colorName} / {v.size} · {v.sku}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 bg-[#FDF3F1] border border-[#D49A8E] text-[#8F3527] text-xs font-medium">
                          {v.stock} left
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="bg-white border border-[#E2D9CA] p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Mail className="w-4 h-4 text-[#9B7F4A]" />
                  <h2 className="font-serif text-2xl">Order Confirmation Emails</h2>
                </div>
                {overview.emailLogs.length === 0 ? (
                  <p className="text-sm text-[#5F5A52]">
                    No automated emails dispatched yet. Place a test order to verify.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#E2D9CA] text-xs">
                    {overview.emailLogs.map((log) => (
                      <li key={log.id} className="py-2.5 flex justify-between gap-3">
                        <div>
                          <p className="font-medium text-[#242424]">{log.subject}</p>
                          <p className="text-[#5F5A52]">{log.toEmail}</p>
                        </div>
                        <span className="uppercase tracking-wider text-[10px] text-[#9B7F4A] shrink-0">
                          {log.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {tab === "products" && (
          <div className="bg-white border border-[#E2D9CA] overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[780px]">
              <thead className="bg-[#F5F1E8] text-[10px] uppercase tracking-[0.18em] text-[#5F5A52] border-b border-[#E2D9CA]">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Stock</th>
                  <th className="px-5 py-3.5">Sold</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2D9CA]">
                {products.map((p) => {
                  const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
                  return (
                    <tr key={p.id} className="hover:bg-[#F5F1E8]/50">
                      <td className="px-5 py-3.5 flex items-center gap-3">
                        <img
                          src={p.images[0]?.url || "/images/cat-decor.png"}
                          alt={p.name}
                          className="w-11 h-14 object-cover border border-[#E2D9CA]"
                        />
                        <div>
                          <p className="font-medium text-[#242424]">{p.name}</p>
                          <p className="text-[11px] text-[#5F5A52]">
                            {p.isActive ? "Active" : "Archived"}
                            {p.isExclusive ? " · Exclusive" : ""}
                          </p>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#5F5A52]">{p.category?.name}</td>
                      <td className="px-5 py-3.5 tabular-nums">
                        {formatINR(p.discountPrice ?? p.basePrice)}
                        {p.discountPrice && (
                          <span className="block text-[11px] text-[#8B8378] line-through">
                            {formatINR(p.basePrice)}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`text-xs px-2 py-0.5 border ${
                            totalStock <= 4
                              ? "border-[#D49A8E] text-[#8F3527] bg-[#FDF3F1]"
                              : "border-[#E2D9CA] text-[#242424]"
                          }`}
                        >
                          {totalStock}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 tabular-nums text-xs">{p.soldCount}</td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          className="p-1.5 text-[#5F5A52] hover:text-[#242424]"
                          aria-label="Edit product"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1.5 text-[#8B8378] hover:text-[#8F3527]"
                          aria-label="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ORDERS */}
        {tab === "orders" && (
          <div className="bg-white border border-[#E2D9CA] overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[820px]">
              <thead className="bg-[#F5F1E8] text-[10px] uppercase tracking-[0.18em] text-[#5F5A52] border-b border-[#E2D9CA]">
                <tr>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Payment</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2D9CA]">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-5 py-4">
                      <p className="font-mono text-xs font-medium">{o.orderNumber}</p>
                      <p className="text-[11px] text-[#5F5A52]">{formatDate(o.createdAt)}</p>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <p className="font-medium text-[#242424]">{o.shippingName}</p>
                      <p className="text-[#5F5A52]">{o.email}</p>
                      <p className="text-[#8B8378]">
                        {o.shippingCity}, {o.shippingState}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <p>{o.paymentMethod}</p>
                      <p className={o.paymentStatus === "PAID" ? "text-[#3E5A3C]" : "text-[#9B7F4A]"}>
                        {o.paymentStatus}
                      </p>
                    </td>
                    <td className="px-5 py-4 tabular-nums font-medium">
                      {formatINR(o.totalAmount)}
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={o.status}
                        onChange={(e) => handleOrderStatus(o.id, e.target.value)}
                        className="px-3 py-1.5 bg-[#F5F1E8] border border-[#D8C7AE] text-xs outline-none"
                      >
                        {["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"].map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* CUSTOMERS */}
        {tab === "customers" && (
          <div className="bg-white border border-[#E2D9CA] overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[700px]">
              <thead className="bg-[#F5F1E8] text-[10px] uppercase tracking-[0.18em] text-[#5F5A52] border-b border-[#E2D9CA]">
                <tr>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Orders</th>
                  <th className="px-5 py-3.5">Lifetime Spend</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2D9CA]">
                {customers.map((c) => {
                  const spend = c.orders.reduce((s, o) => s + o.totalAmount, 0);
                  return (
                    <tr key={c.id}>
                      <td className="px-5 py-4">
                        <p className="font-medium">{c.name}</p>
                        <p className="text-xs text-[#5F5A52]">{c.email}</p>
                      </td>
                      <td className="px-5 py-4 text-xs tabular-nums">{c.orders.length}</td>
                      <td className="px-5 py-4 text-xs tabular-nums font-medium">
                        {formatINR(spend)}
                      </td>
                      <td className="px-5 py-4 text-xs">
                        {c.isActive ? (
                          <span className="text-[#3E5A3C]">Active</span>
                        ) : (
                          <span className="text-[#8F3527]">Suspended</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleCustomer(c.id, !c.isActive)}
                          className="text-xs uppercase tracking-wider underline text-[#5F5A52] hover:text-[#242424]"
                        >
                          {c.isActive ? "Suspend" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* MARKETING (Coupons + Banners) */}
        {tab === "marketing" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleCreateCoupon}
                className="lg:col-span-5 bg-white border border-[#E2D9CA] p-6 space-y-3"
              >
                <h2 className="font-serif text-2xl">Create Coupon</h2>
                <input
                  required
                  placeholder="Code (e.g. LUXURY20)"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F5F1E8] border border-[#E2D9CA] text-sm uppercase"
                />
                <input
                  required
                  placeholder="Description"
                  value={couponForm.description}
                  onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={couponForm.discountType}
                    onChange={(e) =>
                      setCouponForm({
                        ...couponForm,
                        discountType: e.target.value as "PERCENT" | "FIXED",
                      })
                    }
                    className="px-3 py-2 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                  >
                    <option value="PERCENT">Percent (%)</option>
                    <option value="FIXED">Fixed (₹)</option>
                  </select>
                  <input
                    required
                    type="number"
                    placeholder="Value"
                    value={couponForm.discountValue}
                    onChange={(e) =>
                      setCouponForm({ ...couponForm, discountValue: e.target.value })
                    }
                    className="px-3 py-2 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Min order ₹"
                    value={couponForm.minOrderAmount}
                    onChange={(e) =>
                      setCouponForm({ ...couponForm, minOrderAmount: e.target.value })
                    }
                    className="px-3 py-2 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Max discount ₹"
                    value={couponForm.maxDiscount}
                    onChange={(e) =>
                      setCouponForm({ ...couponForm, maxDiscount: e.target.value })
                    }
                    className="px-3 py-2 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-[#242424] text-[#F5F1E8] text-xs uppercase tracking-[0.2em]"
                >
                  Save Coupon
                </button>
              </form>

              <div className="lg:col-span-7 bg-white border border-[#E2D9CA] p-6">
                <h2 className="font-serif text-2xl mb-4">Active Coupons</h2>
                <ul className="divide-y divide-[#E2D9CA]">
                  {coupons.map((c) => (
                    <li key={c.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-mono font-medium text-sm">{c.code}</p>
                        <p className="text-xs text-[#5F5A52]">{c.description}</p>
                        <p className="text-[11px] text-[#8B8378] mt-0.5">
                          Used {c.usedCount} / {c.usageLimit}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleToggleCoupon(c.id, !c.isActive)}
                          className={`text-[10px] uppercase tracking-wider px-2.5 py-1 border ${
                            c.isActive
                              ? "border-[#3E5A3C] text-[#3E5A3C]"
                              : "border-[#D8C7AE] text-[#8B8378]"
                          }`}
                        >
                          {c.isActive ? "Active" : "Paused"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCoupon(c.id)}
                          className="text-[#8B8378] hover:text-[#8F3527]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Promotional Banners */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleCreateBanner}
                className="lg:col-span-5 bg-white border border-[#E2D9CA] p-6 space-y-3"
              >
                <h2 className="font-serif text-2xl">Add Promotional Banner</h2>
                <input
                  required
                  placeholder="Headline"
                  value={bannerForm.title}
                  onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                />
                <input
                  required
                  placeholder="Subtitle"
                  value={bannerForm.subtitle}
                  onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="CTA label"
                    value={bannerForm.ctaLabel}
                    onChange={(e) => setBannerForm({ ...bannerForm, ctaLabel: e.target.value })}
                    className="px-3 py-2 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                  />
                  <select
                    value={bannerForm.placement}
                    onChange={(e) =>
                      setBannerForm({
                        ...bannerForm,
                        placement: e.target.value as "HERO" | "PROMO" | "COLLECTION",
                      })
                    }
                    className="px-3 py-2 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                  >
                    <option value="PROMO">PROMO</option>
                    <option value="HERO">HERO</option>
                    <option value="COLLECTION">COLLECTION</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-[#242424] text-[#F5F1E8] text-xs uppercase tracking-[0.2em]"
                >
                  Save Banner
                </button>
              </form>

              <div className="lg:col-span-7 bg-white border border-[#E2D9CA] p-6">
                <h2 className="font-serif text-2xl mb-4">Homepage Banners</h2>
                <ul className="divide-y divide-[#E2D9CA]">
                  {banners.map((b) => (
                    <li key={b.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[#9B7F4A]">
                          {b.placement}
                        </p>
                        <p className="font-serif text-xl">{b.title}</p>
                        <p className="text-xs text-[#5F5A52]">{b.subtitle}</p>
                      </div>
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          b.isActive ? "text-[#3E5A3C]" : "text-[#D8C7AE]"
                        }`}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* REPORTS */}
        {tab === "reports" && overview && (
          <div className="space-y-8">
            <div className="bg-white border border-[#E2D9CA] p-6">
              <h2 className="font-serif text-2xl mb-4">Weekly Sales Performance</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={overview.weeklySales}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2D9CA" />
                    <XAxis dataKey="week" tick={{ fontSize: 11, fill: "#5F5A52" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#5F5A52" }} />
                    <Tooltip formatter={(v: number) => formatINR(v)} />
                    <Bar dataKey="revenue" fill="#242424" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white border border-[#E2D9CA] p-6">
              <h2 className="font-serif text-2xl mb-4">Best Selling Products Breakdown</h2>
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F5F1E8] text-[10px] uppercase tracking-[0.18em] text-[#5F5A52]">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Units Sold</th>
                    <th className="px-4 py-3 text-right">Est. Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2D9CA]">
                  {overview.bestSellingProducts.map((bp) => (
                    <tr key={bp.fullName}>
                      <td className="px-4 py-3 font-medium">{bp.fullName}</td>
                      <td className="px-4 py-3 text-xs text-[#5F5A52]">{bp.category}</td>
                      <td className="px-4 py-3 tabular-nums">{bp.sold}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{formatINR(bp.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#242424]/55 flex items-center justify-center p-4">
          <div className="bg-white border border-[#D8C7AE] w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-[#E2D9CA] pb-4 mb-5">
              <h2 className="font-serif text-2xl">
                {editingProductId ? "Edit Product" : "Add New Product"}
              </h2>
              <button type="button" onClick={() => setProductModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  placeholder="Product Name *"
                  value={prodForm.name}
                  onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  className="px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                />
                <select
                  required
                  value={prodForm.categoryId}
                  onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
                  className="px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <input
                required
                placeholder="Subtitle *"
                value={prodForm.subtitle}
                onChange={(e) => setProdForm({ ...prodForm, subtitle: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
              />
              <textarea
                required
                rows={3}
                placeholder="Product description *"
                value={prodForm.description}
                onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <input
                  required
                  type="number"
                  placeholder="Base Price ₹"
                  value={prodForm.basePrice}
                  onChange={(e) => setProdForm({ ...prodForm, basePrice: e.target.value })}
                  className="px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                />
                <input
                  type="number"
                  placeholder="Discount Price ₹"
                  value={prodForm.discountPrice}
                  onChange={(e) => setProdForm({ ...prodForm, discountPrice: e.target.value })}
                  className="px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                />
                <input
                  required
                  type="number"
                  placeholder="Stock"
                  value={prodForm.stock}
                  onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                  className="px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                />
                <input
                  required
                  placeholder="SKU"
                  value={prodForm.sku}
                  onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })}
                  className="px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                />
                <input
                  required
                  placeholder="Size"
                  value={prodForm.size}
                  onChange={(e) => setProdForm({ ...prodForm, size: e.target.value })}
                  className="px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                />
                <input
                  required
                  placeholder="Color Name"
                  value={prodForm.colorName}
                  onChange={(e) => setProdForm({ ...prodForm, colorName: e.target.value })}
                  className="px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                />
              </div>
              <input
                required
                placeholder="Image URL (e.g. /images/cat-decor.png)"
                value={prodForm.imageUrl}
                onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
              />
              <div className="flex flex-wrap gap-5 text-xs">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={prodForm.isBestSeller}
                    onChange={(e) => setProdForm({ ...prodForm, isBestSeller: e.target.checked })}
                  />
                  Best Seller
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={prodForm.isNewArrival}
                    onChange={(e) => setProdForm({ ...prodForm, isNewArrival: e.target.checked })}
                  />
                  New Arrival
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={prodForm.isExclusive}
                    onChange={(e) => setProdForm({ ...prodForm, isExclusive: e.target.checked })}
                  />
                  Exclusive Collection
                </label>
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-5 py-2.5 border border-[#E2D9CA] text-xs uppercase tracking-[0.16em]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 bg-[#242424] text-[#F5F1E8] text-xs uppercase tracking-[0.2em]"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
