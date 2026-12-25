"use client";

import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";

const FAQS = [
  {
    q: "Do you ship across India?",
    a: "Yes. We deliver to over 18,000 PIN codes across India. Orders above ₹5,000 qualify for complimentary standard shipping; smaller orders ship for a flat ₹299. Furniture and stone pieces travel in protective wooden crates.",
  },
  {
    q: "Which payment options do you accept?",
    a: "We accept UPI, Credit Cards, Debit Cards, and Net Banking through Razorpay (with server-side payment verification), as well as Cash on Delivery (COD) on eligible PIN codes.",
  },
  {
    q: "How long does delivery take?",
    a: "Home decor, bedding, tableware, and lighting typically arrive within 4–7 business days. Large solid-oak furniture and travertine pieces ship within 7–14 business days with scheduled delivery windows.",
  },
  {
    q: "What is your return & damage policy?",
    a: "Unopened home decor, bedding, and kitchen accessories may be returned within 7 days of delivery. Every shipment is transit-insured—if an item arrives damaged, send a photo via WhatsApp within 24 hours for a complimentary replacement.",
  },
  {
    q: "Are your travertine and oak pieces unique?",
    a: "Yes. Natural Roman travertine and solid European white oak carry organic veining and grain variation, ensuring every piece feels genuinely one of a kind.",
  },
  {
    q: "Do you offer interior styling or trade discounts?",
    a: "We collaborate closely with architects and interior studios across India. Reach out via our Contact page or WhatsApp Concierge to request fabric swatches and trade pricing.",
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-12 lg:py-16 min-h-[65vh]">
      <div className="border-b border-[#E2D9CA] pb-8 mb-10">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">Help Center</p>
        <h1 className="font-serif text-4xl sm:text-5xl mt-2 font-normal">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="divide-y divide-[#E2D9CA] bg-white border border-[#E2D9CA]">
        {FAQS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-[#F5F1E8]/60 transition-colors"
              >
                <span className="font-serif text-xl sm:text-2xl text-[#242424]">{item.q}</span>
                {open ? (
                  <Minus className="w-4 h-4 text-[#9B7F4A] shrink-0" />
                ) : (
                  <Plus className="w-4 h-4 text-[#5F5A52] shrink-0" />
                )}
              </button>
              {open && (
                <div className="px-6 pb-6 text-sm text-[#5F5A52] leading-relaxed">{item.a}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
