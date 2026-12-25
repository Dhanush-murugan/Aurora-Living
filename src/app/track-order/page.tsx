"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PackageSearch, CheckCircle2, Truck, Clock, AlertCircle } from "lucide-react";
import { formatINR } from "@/lib/pricing";
import { formatDate } from "@/lib/utils";

interface TrackedOrder {
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  totalAmount: number;
  shippingCity: string;
  shippingState: string;
  trackingNumber: string | null;
  estimatedDelivery: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    variantLabel: string;
    imageUrl: string;
    quantity: number;
    lineTotal: number;
  }>;
  events: Array<{
    id: string;
    status: string;
    note: string;
    createdAt: string;
  }>;
}

const STEPS = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

function TrackOrderContent() {
  const params = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get("orderNumber") || "");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const performLookup = async (num: string, mail: string) => {
    setError("");
    setLoading(true);
    try {
      const url = `/api/orders/track?orderNumber=${encodeURIComponent(num)}&email=${encodeURIComponent(mail)}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || "Order not found.");
        return;
      }
      setOrder(data.order);
    } catch {
      setError("Could not look up order right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialNum = params.get("orderNumber");
    if (initialNum) {
      performLookup(initialNum, "");
    }
  }, [params]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim()) return;
    performLookup(orderNumber.trim(), email.trim());
  };

  const activeIdx = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-12 lg:py-16 min-h-[65vh]">
      <div className="text-center max-w-xl mx-auto mb-12">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">Order Tracking</p>
        <h1 className="font-serif text-4xl sm:text-5xl mt-2 font-normal">Track Your Delivery</h1>
        <p className="mt-3 text-sm text-[#5F5A52]">
          Enter your Aurora order number and the email used at checkout.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E2D9CA] p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end mb-10"
      >
        <div className="sm:col-span-5">
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
            Order Number
          </label>
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="e.g. AUR-2026-10567"
            className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm uppercase outline-none focus:border-[#B89B62]"
          />
        </div>
        <div className="sm:col-span-4">
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Optional if signed in"
            className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
          />
        </div>
        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.2em] hover:bg-[#36332F] inline-flex items-center justify-center gap-2"
          >
            <PackageSearch className="w-4 h-4" />
            {loading ? "Checking..." : "Track"}
          </button>
        </div>
      </form>

      {error && (
        <div className="p-4 bg-[#FDF3F1] border border-[#D49A8E] text-sm text-[#8F3527] flex items-center gap-2.5 mb-8">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {order && (
        <div className="bg-white border border-[#E2D9CA] p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2D9CA] pb-5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#5F5A52]">
                Order Reference
              </p>
              <h2 className="font-serif text-3xl mt-0.5">{order.orderNumber}</h2>
              <p className="text-xs text-[#5F5A52] mt-1">
                Placed {formatDate(order.createdAt)} · Destination: {order.shippingCity},{" "}
                {order.shippingState}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block px-3.5 py-1 bg-[#F5F1E8] border border-[#B89B62] text-[11px] uppercase tracking-[0.18em]">
                {order.status}
              </span>
              {order.trackingNumber && (
                <p className="text-xs font-mono text-[#5F5A52] mt-2">
                  AWB: {order.trackingNumber}
                </p>
              )}
            </div>
          </div>

          {/* Progress Steps */}
          {order.status !== "CANCELLED" ? (
            <div className="grid grid-cols-5 gap-2 text-center">
              {STEPS.map((step, idx) => {
                const done = idx <= activeIdx;
                return (
                  <div key={step} className="flex flex-col items-center gap-2">
                    <div
                      className={`w-8 h-8 rounded-full border flex items-center justify-center ${
                        done
                          ? "bg-[#242424] border-[#242424] text-[#F5F1E8]"
                          : "bg-[#F5F1E8] border-[#D8C7AE] text-[#8B8378]"
                      }`}
                    >
                      {step === "SHIPPED" ? (
                        <Truck className="w-3.5 h-3.5" />
                      ) : done ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <span
                      className={`text-[10px] uppercase tracking-[0.14em] ${
                        done ? "text-[#242424] font-medium" : "text-[#8B8378]"
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="p-4 bg-[#FDF3F1] text-sm text-[#8F3527]">
              This order has been cancelled. Contact our concierge on WhatsApp if you need assistance.
            </p>
          )}

          {/* Timeline */}
          <div className="space-y-3 border-t border-[#E2D9CA] pt-6">
            <h3 className="text-[11px] uppercase tracking-[0.18em] text-[#9B7F4A]">
              Shipment Updates
            </h3>
            <ul className="space-y-3">
              {order.events.map((ev) => (
                <li key={ev.id} className="flex items-start gap-3 text-sm">
                  <span className="w-2 h-2 rounded-full bg-[#B89B62] mt-1.5 shrink-0" />
                  <div>
                    <p className="text-[#242424]">{ev.note}</p>
                    <p className="text-[11px] text-[#8B8378] mt-0.5">{formatDate(ev.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Items */}
          <div className="border-t border-[#E2D9CA] pt-6 space-y-3">
            <h3 className="text-[11px] uppercase tracking-[0.18em] text-[#5F5A52]">
              Items in Shipment
            </h3>
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 text-sm">
                <img
                  src={item.imageUrl}
                  alt={item.productName}
                  className="w-14 h-18 object-cover border border-[#E2D9CA]"
                />
                <div className="flex-1">
                  <p className="font-serif text-lg">{item.productName}</p>
                  <p className="text-xs text-[#5F5A52]">
                    {item.variantLabel} · Qty {item.quantity}
                  </p>
                </div>
                <span className="tabular-nums font-medium">{formatINR(item.lineTotal)}</span>
              </div>
            ))}
            <div className="pt-3 border-t border-[#E2D9CA] flex justify-between font-medium">
              <span>Order Total ({order.paymentStatus})</span>
              <span className="tabular-nums">{formatINR(order.totalAmount)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="max-w-4xl mx-auto px-5 py-20 text-sm">Loading tracker...</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
