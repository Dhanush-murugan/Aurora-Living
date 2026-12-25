"use client";

import React, { useState } from "react";
import { ShieldCheck, Smartphone, CreditCard, Landmark, X, AlertTriangle } from "lucide-react";
import { formatINR } from "@/lib/pricing";

interface RazorpayModalProps {
  open: boolean;
  orderNumber: string;
  amount: number;
  razorpayOrderId: string;
  loading: boolean;
  onSelectOutcome: (outcome: "SUCCESS" | "FAILED", channel: "UPI" | "CARD" | "NETBANKING") => void;
  onClose: () => void;
}

export function RazorpayModal({
  open,
  orderNumber,
  amount,
  razorpayOrderId,
  loading,
  onSelectOutcome,
  onClose,
}: RazorpayModalProps) {
  const [channel, setChannel] = useState<"UPI" | "CARD" | "NETBANKING">("UPI");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#242424]/60 backdrop-blur-[2px]">
      <div className="w-full max-w-md bg-white border border-[#D8C7AE] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-[#242424] text-[#F5F1E8] px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#D8C7AE]">
              Razorpay Test Mode
            </p>
            <h3 className="font-serif text-xl mt-0.5">Aurora Living Checkout</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close payment modal" disabled={loading}>
            <X className="w-5 h-5 text-[#D8C7AE]" />
          </button>
        </div>

        {/* Amount strip */}
        <div className="px-6 py-4 bg-[#F5F1E8] border-b border-[#E2D9CA] flex items-center justify-between">
          <div>
            <p className="text-[11px] text-[#5F5A52] uppercase tracking-[0.14em]">Order {orderNumber}</p>
            <p className="text-[10px] text-[#8B8378] mt-0.5 font-mono">{razorpayOrderId}</p>
          </div>
          <p className="font-serif text-2xl font-medium tabular-nums">{formatINR(amount)}</p>
        </div>

        {/* Payment Method Selector */}
        <div className="p-6 space-y-5">
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#5F5A52]">
              Select Payment Method
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { key: "UPI" as const, label: "UPI", icon: Smartphone },
                { key: "CARD" as const, label: "Card", icon: CreditCard },
                { key: "NETBANKING" as const, label: "NetBanking", icon: Landmark },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = channel === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setChannel(opt.key)}
                    className={`py-3 px-2 border text-center flex flex-col items-center gap-1.5 transition-colors ${
                      active
                        ? "border-[#242424] bg-[#F5F1E8] text-[#242424]"
                        : "border-[#E2D9CA] text-[#5F5A52] hover:border-[#B89B62]"
                    }`}
                  >
                    <Icon className="w-4 h-4 stroke-[1.5]" />
                    <span className="text-[11px] tracking-wide">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-3 bg-[#ECE5D8]/60 border border-[#D8C7AE] text-[11px] text-[#5F5A52] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-[#9B7F4A] shrink-0 mt-0.5" />
            <span>
              <strong>Sandbox Simulator:</strong> No live Razorpay keys detected in <code>.env</code>. Both success and failure buttons trigger real server-side verification, stock updates, and email logs.
            </span>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              disabled={loading}
              onClick={() => onSelectOutcome("SUCCESS", channel)}
              className="w-full py-3.5 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.2em] hover:bg-[#36332F] transition-colors disabled:opacity-50"
            >
              {loading ? "Verifying server-side..." : `Simulate Successful ${channel} Payment`}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => onSelectOutcome("FAILED", channel)}
              className="w-full py-3 border border-[#B85A4A]/60 text-[#8F3527] text-[11px] uppercase tracking-[0.18em] hover:bg-[#FDF3F1] transition-colors disabled:opacity-50"
            >
              Simulate Payment Failure
            </button>
          </div>

          <p className="text-[10px] text-center text-[#8B8378] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#9B7F4A]" />
            Verified server-side via HMAC SHA-256 signature check
          </p>
        </div>
      </div>
    </div>
  );
}
