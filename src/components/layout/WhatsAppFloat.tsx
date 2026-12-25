"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210";

export function WhatsAppFloat() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hello%20Aurora%20Living%2C%20I%20would%20love%20to%20speak%20with%20your%20design%20concierge.`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with Aurora Living on WhatsApp"
      className="fixed bottom-5 right-5 z-30 flex items-center gap-2 bg-[#242424] text-[#F5F1E8] px-4 py-3 border border-[#B89B62]/60 shadow-lg hover:bg-[#36332F] transition-all group"
    >
      <MessageCircle className="w-4 h-4 text-[#D8C7AE] stroke-[1.6]" />
      <span className="text-[11px] uppercase tracking-[0.16em] hidden sm:inline">
        Concierge
      </span>
    </a>
  );
}
