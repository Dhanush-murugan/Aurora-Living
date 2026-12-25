"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Package,
  MapPin,
  User as UserIcon,
  Heart,
  LogOut,
  Trash2,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR } from "@/lib/pricing";
import { formatDate } from "@/lib/utils";

interface AddressDTO {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
}

interface OrderDTO {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  totalAmount: number;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    variantLabel: string;
    imageUrl: string;
    quantity: number;
    lineTotal: number;
  }>;
}

export default function AccountPage() {
  const router = useRouter();
  const { user, authLoading, logout, refreshUser, wishlist, showToast } = useStore();
  const [tab, setTab] = useState<"orders" | "addresses" | "profile">("orders");

  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [addresses, setAddresses] = useState<AddressDTO[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    isDefault: true,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setPhone(user.phone || "");
    fetch("/api/account/orders")
      .then((r) => r.json())
      .then((d) => setOrders(d.orders || []))
      .catch(() => {});
    fetch("/api/account/addresses")
      .then((r) => r.json())
      .then((d) => setAddresses(d.addresses || []))
      .catch(() => {});
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone }),
    });
    if (res.ok) {
      await refreshUser();
      showToast("Profile updated.");
    } else {
      showToast("Could not update profile.", "error");
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addrForm),
    });
    const data = await res.json();
    if (res.ok) {
      setAddresses((prev) => [data.address, ...prev]);
      setShowAddrForm(false);
      setAddrForm({
        label: "Home",
        fullName: "",
        phone: "",
        line1: "",
        line2: "",
        city: "",
        state: "",
        postalCode: "",
        isDefault: false,
      });
      showToast("Address saved.");
    } else {
      showToast(data.error || "Could not save address.", "error");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/account/addresses/${id}`, { method: "DELETE" });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast("Address removed.", "info");
    }
  };

  if (authLoading || !user) {
    return (
      <div className="max-w-6xl mx-auto px-5 py-20 text-sm text-[#5F5A52]">
        Loading your account...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 min-h-[70vh]">
      <div className="border-b border-[#E2D9CA] pb-8 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">
            Client Dashboard
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl mt-2 font-normal">
            Welcome, {user.name.split(" ")[0]}
          </h1>
          <p className="text-xs text-[#5F5A52] mt-1">{user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {user.role === "ADMIN" && (
            <Link
              href="/admin"
              className="px-5 py-2.5 border border-[#B89B62] text-xs uppercase tracking-[0.16em] inline-flex items-center gap-1.5 hover:bg-white"
            >
              <ShieldCheck className="w-4 h-4 text-[#9B7F4A]" /> Admin Portal
            </Link>
          )}
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/");
            }}
            className="px-5 py-2.5 border border-[#242424] text-xs uppercase tracking-[0.16em] inline-flex items-center gap-1.5 hover:bg-[#242424] hover:text-[#F5F1E8] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Sidebar nav */}
        <aside className="lg:col-span-3 space-y-2">
          {[
            { key: "orders" as const, label: `Order History (${orders.length})`, icon: Package },
            { key: "addresses" as const, label: `Saved Addresses (${addresses.length})`, icon: MapPin },
            { key: "profile" as const, label: "Profile Settings", icon: UserIcon },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`w-full px-4 py-3 text-left text-xs uppercase tracking-[0.16em] flex items-center gap-3 border transition-colors ${
                  tab === item.key
                    ? "bg-[#242424] text-[#F5F1E8] border-[#242424]"
                    : "bg-white text-[#5F5A52] border-[#E2D9CA] hover:border-[#B89B62]"
                }`}
              >
                <Icon className="w-4 h-4 stroke-[1.5]" />
                {item.label}
              </button>
            );
          })}
          <Link
            href="/wishlist"
            className="w-full px-4 py-3 text-left text-xs uppercase tracking-[0.16em] flex items-center gap-3 border bg-white text-[#5F5A52] border-[#E2D9CA] hover:border-[#B89B62]"
          >
            <Heart className="w-4 h-4 stroke-[1.5]" />
            Wishlist ({wishlist.length})
          </Link>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9">
          {tab === "orders" && (
            <div className="space-y-5">
              {orders.length === 0 ? (
                <div className="bg-white border border-[#E2D9CA] p-12 text-center">
                  <p className="font-serif text-2xl">No orders yet</p>
                  <p className="text-sm text-[#5F5A52] mt-2">
                    Your Aurora Living purchases and delivery timelines will appear here.
                  </p>
                  <Link
                    href="/shop"
                    className="inline-block mt-6 px-7 py-3 bg-[#242424] text-[#F5F1E8] text-xs uppercase tracking-[0.18em]"
                  >
                    Explore Shop
                  </Link>
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="bg-white border border-[#E2D9CA] p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2D9CA] pb-4">
                      <div>
                        <p className="font-mono text-sm font-medium">{order.orderNumber}</p>
                        <p className="text-xs text-[#5F5A52] mt-0.5">
                          {formatDate(order.createdAt)} · {order.paymentMethod} ({order.paymentStatus})
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 bg-[#F5F1E8] border border-[#D8C7AE] text-[10px] uppercase tracking-[0.16em]">
                          {order.status}
                        </span>
                        <span className="font-medium tabular-nums">
                          {formatINR(order.totalAmount)}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-4 text-sm">
                          <img
                            src={item.imageUrl}
                            alt={item.productName}
                            className="w-12 h-16 object-cover border border-[#E2D9CA]"
                          />
                          <div className="flex-1">
                            <p className="font-serif text-lg leading-tight">{item.productName}</p>
                            <p className="text-xs text-[#5F5A52]">
                              {item.variantLabel} · Qty {item.quantity}
                            </p>
                          </div>
                          <span className="tabular-nums">{formatINR(item.lineTotal)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-2 text-right">
                      <Link
                        href={`/track-order?orderNumber=${order.orderNumber}`}
                        className="text-xs uppercase tracking-[0.18em] text-[#9B7F4A] hover:underline"
                      >
                        Track Delivery →
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "addresses" && (
            <div className="space-y-5">
              <div className="flex justify-between items-center">
                <h2 className="font-serif text-2xl">Saved Addresses</h2>
                <button
                  type="button"
                  onClick={() => setShowAddrForm((s) => !s)}
                  className="px-4 py-2 bg-[#242424] text-[#F5F1E8] text-[10px] uppercase tracking-[0.18em] inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Address
                </button>
              </div>

              {showAddrForm && (
                <form
                  onSubmit={handleAddAddress}
                  className="bg-white border border-[#D8C7AE] p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <input
                    required
                    placeholder="Label (Home, Studio)"
                    value={addrForm.label}
                    onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                    className="px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                  />
                  <input
                    required
                    placeholder="Recipient full name"
                    value={addrForm.fullName}
                    onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                    className="px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                  />
                  <input
                    required
                    placeholder="Phone"
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                    className="px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                  />
                  <input
                    required
                    placeholder="PIN Code"
                    value={addrForm.postalCode}
                    onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                    className="px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                  />
                  <input
                    required
                    placeholder="Street address"
                    value={addrForm.line1}
                    onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                    className="sm:col-span-2 px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                  />
                  <input
                    required
                    placeholder="City"
                    value={addrForm.city}
                    onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                    className="px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                  />
                  <input
                    required
                    placeholder="State"
                    value={addrForm.state}
                    onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                    className="px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 py-3 bg-[#242424] text-[#F5F1E8] text-xs uppercase tracking-[0.2em]"
                  >
                    Save Address
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {addresses.map((addr) => (
                  <div key={addr.id} className="bg-white border border-[#E2D9CA] p-5 space-y-1.5 text-sm">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] uppercase tracking-[0.18em] px-2.5 py-0.5 bg-[#F5F1E8] border border-[#D8C7AE]">
                        {addr.label} {addr.isDefault ? "· Default" : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="text-[#8B8378] hover:text-[#8F3527]"
                      >
                        <Trash2 className="w-4 h-4 stroke-[1.5]" />
                      </button>
                    </div>
                    <p className="font-medium">{addr.fullName}</p>
                    <p className="text-[#5F5A52]">{addr.line1}</p>
                    {addr.line2 && <p className="text-[#5F5A52]">{addr.line2}</p>}
                    <p className="text-[#5F5A52]">
                      {addr.city}, {addr.state} — {addr.postalCode}
                    </p>
                    <p className="text-xs text-[#8B8378] pt-1">{addr.phone}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "profile" && (
            <form
              onSubmit={handleSaveProfile}
              className="bg-white border border-[#E2D9CA] p-6 sm:p-8 max-w-lg space-y-4"
            >
              <h2 className="font-serif text-2xl border-b border-[#E2D9CA] pb-3">
                Profile Settings
              </h2>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
                  Email Address (read-only)
                </label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full px-3.5 py-2.5 bg-[#ECE5D8] border border-[#E2D9CA] text-sm text-[#5F5A52]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-7 py-3 bg-[#242424] text-[#F5F1E8] text-xs uppercase tracking-[0.2em]"
              >
                Save Changes
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
