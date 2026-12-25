"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, CheckCircle2, AlertCircle, Banknote, CreditCard, ArrowRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR } from "@/lib/pricing";
import { RazorpayModal } from "@/components/store/RazorpayModal";

interface ConfirmedOrder {
  orderNumber: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  trackingNumber?: string;
}

export default function CheckoutPage() {
  const { cart, totals, appliedCoupon, clearCart, user, showToast } = useStore();

  const [email, setEmail] = useState("");
  const [shippingName, setShippingName] = useState("");
  const [shippingPhone, setShippingPhone] = useState("");
  const [shippingLine1, setShippingLine1] = useState("");
  const [shippingLine2, setShippingLine2] = useState("");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingState, setShippingState] = useState("");
  const [shippingPostal, setShippingPostal] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"RAZORPAY" | "COD">("RAZORPAY");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState<ConfirmedOrder | null>(null);

  // Razorpay Sandbox modal state
  const [rzpOrder, setRzpOrder] = useState<{
    id: string;
    orderNumber: string;
    totalAmount: number;
    razorpayOrderId: string;
  } | null>(null);
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  // Pre-fill from logged-in account & default address
  useEffect(() => {
    if (user) {
      setEmail(user.email);
      setShippingName(user.name);
      if (user.phone) setShippingPhone(user.phone);
      fetch("/api/account/addresses")
        .then((r) => r.json())
        .then((d) => {
          const def = d.addresses?.find((a: { isDefault: boolean }) => a.isDefault) || d.addresses?.[0];
          if (def) {
            setShippingName(def.fullName);
            setShippingPhone(def.phone);
            setShippingLine1(def.line1);
            setShippingLine2(def.line2 || "");
            setShippingCity(def.city);
            setShippingState(def.state);
            setShippingPostal(def.postalCode);
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          shippingName,
          shippingPhone,
          shippingLine1,
          shippingLine2,
          shippingCity,
          shippingState,
          shippingPostal,
          notes,
          paymentMethod,
          couponCode: appliedCoupon?.code || "",
          items: cart.map((c) => ({
            productId: c.productId,
            variantId: c.variantId,
            quantity: c.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not place your order.");
        return;
      }

      if (paymentMethod === "COD") {
        setConfirmed({
          orderNumber: data.order.orderNumber,
          totalAmount: data.order.totalAmount,
          paymentMethod: "Cash on Delivery",
          paymentStatus: "Confirmed (Pay on Delivery)",
        });
        clearCart();
        showToast("Order confirmed!");
      } else {
        setRzpOrder({
          id: data.order.id,
          orderNumber: data.order.orderNumber,
          totalAmount: data.order.totalAmount,
          razorpayOrderId: data.order.razorpayOrderId,
        });
      }
    } catch {
      setError("Network error while creating order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRazorpayOutcome = async (
    outcome: "SUCCESS" | "FAILED",
    channel: "UPI" | "CARD" | "NETBANKING"
  ) => {
    if (!rzpOrder) return;
    setVerifyingPayment(true);
    setError("");
    try {
      const res = await fetch("/api/orders/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: rzpOrder.id,
          outcome,
          paymentChannel: channel,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.verified) {
        setRzpOrder(null);
        setError(
          data.error ||
            "Payment failed. Your order remains unpaid—please retry or choose Cash on Delivery."
        );
        showToast("Payment failed.", "error");
        return;
      }

      setRzpOrder(null);
      setConfirmed({
        orderNumber: data.order.orderNumber,
        totalAmount: data.order.totalAmount,
        paymentMethod: `Razorpay (${channel})`,
        paymentStatus: "PAID — Server Verified",
        trackingNumber: data.order.trackingNumber,
      });
      clearCart();
      showToast("Payment verified & order confirmed!");
    } catch {
      setRzpOrder(null);
      setError("Unable to verify payment right now.");
    } finally {
      setVerifyingPayment(false);
    }
  };

  if (confirmed) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-20">
        <div className="bg-white border border-[#D8C7AE] p-10 text-center space-y-5">
          <CheckCircle2 className="w-12 h-12 text-[#9B7F4A] mx-auto stroke-[1.3]" />
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#9B7F4A]">
            Order Confirmed
          </p>
          <h1 className="font-serif text-4xl font-normal">Thank you for choosing Aurora Living</h1>
          <p className="text-sm text-[#5F5A52]">
            A confirmation summary has been recorded and dispatched to <strong>{email}</strong>.
          </p>

          <div className="my-6 p-6 bg-[#F5F1E8] border border-[#E2D9CA] text-left space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#5F5A52]">Order Number</span>
              <span className="font-mono font-medium">{confirmed.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5F5A52]">Payment Method</span>
              <span>{confirmed.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5F5A52]">Payment Status</span>
              <span className="text-[#3E5A3C] font-medium">{confirmed.paymentStatus}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#D8C7AE] font-medium">
              <span>Final Total</span>
              <span className="tabular-nums">{formatINR(confirmed.totalAmount)}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href={`/track-order?orderNumber=${confirmed.orderNumber}`}
              className="px-7 py-3.5 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.2em]"
            >
              Track Order
            </Link>
            <Link
              href="/shop"
              className="px-7 py-3.5 border border-[#242424] text-[#242424] text-[11px] uppercase tracking-[0.2em]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-5 py-24 text-center">
        <h1 className="font-serif text-4xl">Your bag is empty</h1>
        <p className="mt-3 text-sm text-[#5F5A52]">Add pieces to your bag before checking out.</p>
        <Link
          href="/shop"
          className="inline-block mt-7 px-8 py-3.5 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.2em]"
        >
          Explore Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      <div className="border-b border-[#E2D9CA] pb-8 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">
            Secure Order Placement
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl mt-2 font-normal">Checkout</h1>
        </div>
        {!user && (
          <p className="text-xs text-[#5F5A52]">
            Returning client?{" "}
            <Link href="/login" className="underline text-[#242424]">
              Sign in for saved addresses
            </Link>
          </p>
        )}
      </div>

      {error && (
        <div className="mb-8 p-4 bg-[#FDF3F1] border border-[#D49A8E] text-sm text-[#8F3527] flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Payment / Checkout Notice</p>
            <p className="text-xs mt-0.5">{error}</p>
          </div>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Form Fields */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white border border-[#E2D9CA] p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl border-b border-[#E2D9CA] pb-3">
              1. Contact & Shipping Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={shippingPhone}
                  onChange={(e) => setShippingPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={shippingName}
                  onChange={(e) => setShippingName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={shippingLine1}
                  onChange={(e) => setShippingLine1(e.target.value)}
                  placeholder="House number, street, locality"
                  className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
                  Apartment / Landmark (Optional)
                </label>
                <input
                  type="text"
                  value={shippingLine2}
                  onChange={(e) => setShippingLine2(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={shippingCity}
                  onChange={(e) => setShippingCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
                  State *
                </label>
                <input
                  type="text"
                  required
                  value={shippingState}
                  onChange={(e) => setShippingState(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
                  PIN Code *
                </label>
                <input
                  type="text"
                  required
                  value={shippingPostal}
                  onChange={(e) => setShippingPostal(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
                  Delivery Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Elevator access, timing..."
                  className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
                />
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E2D9CA] p-6 sm:p-8 space-y-4">
            <h2 className="font-serif text-2xl border-b border-[#E2D9CA] pb-3">
              2. Payment Method
            </h2>
            <label
              className={`flex items-start gap-4 p-4 border cursor-pointer transition-colors ${
                paymentMethod === "RAZORPAY"
                  ? "border-[#242424] bg-[#F5F1E8]"
                  : "border-[#E2D9CA]"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === "RAZORPAY"}
                onChange={() => setPaymentMethod("RAZORPAY")}
                className="mt-1 accent-[#242424]"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2 font-medium text-sm">
                  <CreditCard className="w-4 h-4 text-[#9B7F4A]" />
                  Razorpay — UPI, Credit / Debit Card, Net Banking
                </div>
                <p className="text-xs text-[#5F5A52] mt-1">
                  Test Mode active with server-side HMAC SHA-256 verification. You can test both successful and failed payment flows.
                </p>
              </div>
            </label>

            <label
              className={`flex items-start gap-4 p-4 border cursor-pointer transition-colors ${
                paymentMethod === "COD"
                  ? "border-[#242424] bg-[#F5F1E8]"
                  : "border-[#E2D9CA]"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === "COD"}
                onChange={() => setPaymentMethod("COD")}
                className="mt-1 accent-[#242424]"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2 font-medium text-sm">
                  <Banknote className="w-4 h-4 text-[#9B7F4A]" />
                  Cash on Delivery (COD)
                </div>
                <p className="text-xs text-[#5F5A52] mt-1">
                  Pay safely via cash or UPI upon delivery of your order.
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-[#E2D9CA] p-6 sm:p-8 space-y-5 lg:sticky lg:top-28">
            <h2 className="font-serif text-2xl border-b border-[#E2D9CA] pb-3">Your Order</h2>
            <ul className="space-y-4 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => (
                <li key={item.variantId} className="flex gap-3.5 text-sm">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-16 h-20 object-cover border border-[#E2D9CA] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-base leading-tight truncate">{item.name}</p>
                    <p className="text-xs text-[#5F5A52] mt-0.5">{item.variantLabel}</p>
                    <p className="text-xs text-[#5F5A52] mt-1">Qty {item.quantity}</p>
                  </div>
                  <span className="tabular-nums font-medium">
                    {formatINR(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-2.5 text-sm border-t border-[#E2D9CA] pt-4">
              <div className="flex justify-between text-[#5F5A52]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(totals.subtotal)}</span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-[#3E5A3C]">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span className="tabular-nums">−{formatINR(totals.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5F5A52]">
                <span>GST (18%)</span>
                <span className="tabular-nums">{formatINR(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-[#5F5A52]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {totals.shippingAmount === 0 ? "Complimentary" : formatINR(totals.shippingAmount)}
                </span>
              </div>
              <div className="flex justify-between text-lg font-medium pt-3 border-t border-[#E2D9CA]">
                <span>Total</span>
                <span className="tabular-nums">{formatINR(totals.totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.22em] hover:bg-[#36332F] disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
            >
              {submitting
                ? "Processing Order..."
                : paymentMethod === "COD"
                ? `Place COD Order · ${formatINR(totals.totalAmount)}`
                : `Pay Securely · ${formatINR(totals.totalAmount)}`}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <p className="text-[11px] text-[#5F5A52] flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#9B7F4A]" />
              Protected with server-side total & signature verification
            </p>
          </div>
        </div>
      </form>

      {rzpOrder && (
        <RazorpayModal
          open={Boolean(rzpOrder)}
          orderNumber={rzpOrder.orderNumber}
          amount={rzpOrder.totalAmount}
          razorpayOrderId={rzpOrder.razorpayOrderId}
          loading={verifyingPayment}
          onSelectOutcome={handleRazorpayOutcome}
          onClose={() => setRzpOrder(null)}
        />
      )}
    </div>
  );
}
