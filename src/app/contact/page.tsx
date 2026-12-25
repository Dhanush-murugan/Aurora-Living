"use client";

import React, { useState } from "react";
import { MapPin, Mail, Phone, MessageCircle, CheckCircle2 } from "lucide-react";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setDone("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Could not send message.");
      else {
        setDone(data.message);
        setForm({ name: "", email: "", phone: "", subject: "", message: "" });
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      <div className="border-b border-[#E2D9CA] pb-8 mb-12 max-w-2xl">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">Studio Concierge</p>
        <h1 className="font-serif text-4xl sm:text-5xl mt-2 font-normal">Contact Us</h1>
        <p className="mt-3 text-sm sm:text-base text-[#5F5A52]">
          Questions about dimensions, fabric swatches, custom trade orders, or deliveries? Speak directly with our Chennai studio.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E2D9CA] p-7 space-y-5 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#9B7F4A] shrink-0 mt-1" />
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#5F5A52]">Atelier</p>
                <p className="mt-1">24, Khader Nawaz Khan Road, Nungambakkam, Chennai 600006</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#9B7F4A] shrink-0 mt-1" />
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#5F5A52]">Email</p>
                <p className="mt-1">concierge@auroraliving.in</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#9B7F4A] shrink-0 mt-1" />
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#5F5A52]">Telephone</p>
                <p className="mt-1">+91 98765 43210 (Tue – Sun, 11 AM – 7:30 PM)</p>
              </div>
            </div>
          </div>

          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hello%20Aurora%20Living%2C%20I%20have%20an%20inquiry.`}
            target="_blank"
            rel="noreferrer"
            className="w-full py-4 bg-[#242424] text-[#F5F1E8] text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-[#36332F]"
          >
            <MessageCircle className="w-4 h-4 text-[#D8C7AE]" /> Chat on WhatsApp
          </a>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 bg-white border border-[#E2D9CA] p-7 sm:p-9 space-y-5">
          <h2 className="font-serif text-3xl font-normal">Send an Inquiry</h2>
          {done && (
            <div className="p-4 bg-[#F1F6F0] border border-[#BBD0B8] text-sm text-[#3E5A3C] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> {done}
            </div>
          )}
          {error && (
            <p className="p-3 bg-[#FDF3F1] border border-[#D49A8E] text-xs text-[#8F3527]">{error}</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Your name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-4 py-3 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
            />
            <input
              type="email"
              required
              placeholder="Email address *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="px-4 py-3 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              placeholder="Phone (optional)"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="px-4 py-3 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
            />
            <input
              required
              placeholder="Subject *"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="px-4 py-3 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
            />
          </div>
          <textarea
            required
            rows={5}
            placeholder="How may our studio assist you? *"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full px-4 py-3 bg-[#F5F1E8] border border-[#E2D9CA] text-sm outline-none focus:border-[#B89B62]"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-9 py-3.5 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.22em] hover:bg-[#36332F] disabled:opacity-50"
          >
            {loading ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </div>
  );
}
