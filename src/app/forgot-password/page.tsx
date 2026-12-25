"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function ForgotPasswordContent() {
  const params = useSearchParams();
  const tokenFromUrl = params.get("token");

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Could not process request.");
      else {
        setMessage(data.message);
        if (data.demoResetUrl) setDemoUrl(data.demoResetUrl);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: tokenFromUrl, password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Reset failed.");
      else setMessage(data.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-5 py-16">
      <div className="w-full max-w-md bg-white border border-[#E2D9CA] p-8 sm:p-10">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A] text-center">
          Account Recovery
        </p>
        <h1 className="font-serif text-3xl text-center mt-2 font-normal">
          {tokenFromUrl ? "Set New Password" : "Forgot Password"}
        </h1>

        {error && <p className="mt-4 text-xs text-[#8F3527] bg-[#FDF3F1] p-3 border border-[#D49A8E]">{error}</p>}
        {message && <p className="mt-4 text-xs text-[#3E5A3C] bg-[#F1F6F0] p-3 border border-[#BBD0B8]">{message}</p>}

        {demoUrl && (
          <div className="mt-4 p-3 bg-[#F5F1E8] border border-[#D8C7AE] text-[11px]">
            <p className="text-[#5F5A52] mb-1">Simulated Email Link (no SMTP configured):</p>
            <a href={demoUrl} className="underline text-[#242424] break-all">
              {demoUrl}
            </a>
          </div>
        )}

        {tokenFromUrl ? (
          <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password (min 6 chars)"
              className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.2em]"
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRequestReset} className="mt-6 space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your account email"
              className="w-full px-3.5 py-2.5 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.2em]"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-[#5F5A52]">
          <Link href="/login" className="underline text-[#242424]">
            Return to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm">Loading...</div>}>
      <ForgotPasswordContent />
    </Suspense>
  );
}
