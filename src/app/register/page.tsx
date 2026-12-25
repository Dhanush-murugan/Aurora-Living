"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, AlertCircle } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser, showToast } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create account.");
        return;
      }
      await refreshUser();
      showToast("Account created. Welcome to Aurora Living.");
      router.push("/account");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-5 py-16">
      <div className="w-full max-w-md bg-white border border-[#E2D9CA] p-8 sm:p-10">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A] text-center">
          Join Aurora Living
        </p>
        <h1 className="font-serif text-4xl text-center mt-2 font-normal">Create Account</h1>

        {error && (
          <div className="mt-5 p-3 bg-[#FDF3F1] border border-[#D49A8E] text-xs text-[#8F3527] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
            />
          </div>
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
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
              Phone (Optional)
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5F5A52] mb-1.5">
              Password (min. 6 characters)
            </label>
            <input
              type="password"
              required
              minLength={6}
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
            {loading ? "Creating account..." : "Register"} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="mt-7 pt-5 border-t border-[#E2D9CA] text-center text-xs text-[#5F5A52]">
          Already have an account?{" "}
          <Link href="/login" className="text-[#242424] underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
