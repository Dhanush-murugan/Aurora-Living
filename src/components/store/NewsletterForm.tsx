"use client";

import React, { useState } from "react";
import { ArrowRight } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Please enter a valid email address.");
        return;
      }
      setStatus("success");
      setMessage(data.message);
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Unable to subscribe right now. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto">
      <div className="flex border-b border-[#242424] pb-2 gap-3">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-[#787166]"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#242424] hover:text-[#9B7F4A] disabled:opacity-50 transition-colors"
        >
          {status === "loading" ? "Joining..." : "Subscribe"}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
      {message && (
        <p
          className={`mt-3 text-xs ${
            status === "success" ? "text-[#3E5A3C]" : "text-[#9A3A2E]"
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}
