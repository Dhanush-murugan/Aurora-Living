"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, AlertCircle } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser, showToast } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }
      await refreshUser();
      showToast(`Welcome back, ${data.user.name}.`);
      router.push(data.user.role === "ADMIN" ? "/admin" : "/account");
    } catch {
      setError("Unable to sign in right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-5 py-16">
      <div className="w-full max-w-md bg-white border border-[#E2D9CA] p-8 sm:p-10">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A] text-center">
          Client Portal
        </p>
        <h1 className="font-serif text-4xl text-center mt-2 font-normal">Sign In</h1>
        <p className="text-xs text-[#5F5A52] text-center mt-2">
          Access saved addresses, orders, and your curated wishlist.
        </p>

        {error && (
          <div className="mt-5 p-3 bg-[#FDF3F1] border border-[#D49A8E] text-xs text-[#8F3527] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
              Email Address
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
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[11px] uppercase tracking-[0.16em] text-[#5F5A52]">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-[11px] text-[#9B7F4A] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.22em] hover:bg-[#36332F] disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            {loading ? "Signing in..." : "Sign In"} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="mt-7 pt-5 border-t border-[#E2D9CA] text-center text-xs text-[#5F5A52]">
          New to Aurora Living?{" "}
          <Link href="/register" className="text-[#242424] underline">
            Create an account
          </Link>
        </div>

        {/* Helpful demo credentials for client evaluation */}
        <div className="mt-6 p-4 bg-[#F5F1E8] border border-[#D8C7AE] text-[11px] text-[#5F5A52] space-y-1.5">
          <p className="uppercase tracking-[0.16em] text-[#242424] font-medium">
            Demo Credentials
          </p>
          <p>
            Customer: <code>customer@auroraliving.in</code> / <code>Customer@123</code>
          </p>
          <p>
            Admin: <code>admin@auroraliving.in</code> / <code>Admin@123</code>
          </p>
        </div>
      </div>
    </div>
  );
}
