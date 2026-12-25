"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Instagram, MessageCircle, Mail, MapPin } from "lucide-react";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210";

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="bg-[#242424] text-[#F5F1E8] border-t border-[#36332F]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div>
            <Link
              href="/"
              className="font-serif text-2xl tracking-[0.2em] uppercase text-[#F5F1E8]"
            >
              Aurora Living
            </Link>
            <p className="mt-4 text-sm text-[#D8C7AE]/85 leading-relaxed max-w-xs">
              Curated minimalist furniture, natural stone objects, lighting, and Belgian linen crafted for calm, modern homes.
            </p>
            <div className="mt-6 flex items-center gap-4">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 border border-[#4A4640] flex items-center justify-center hover:border-[#B89B62] hover:text-[#B89B62] transition-colors"
              >
                <Instagram className="w-4 h-4 stroke-[1.5]" />
              </a>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hello%20Aurora%20Living%2C%20I%20would%20like%20assistance%20with%20an%20order.`}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp Support"
                className="w-9 h-9 border border-[#4A4640] flex items-center justify-center hover:border-[#B89B62] hover:text-[#B89B62] transition-colors"
              >
                <MessageCircle className="w-4 h-4 stroke-[1.5]" />
              </a>
              <a
                href="mailto:concierge@auroraliving.in"
                aria-label="Email"
                className="w-9 h-9 border border-[#4A4640] flex items-center justify-center hover:border-[#B89B62] hover:text-[#B89B62] transition-colors"
              >
                <Mail className="w-4 h-4 stroke-[1.5]" />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#D8C7AE] mb-5">
              Collections
            </h3>
            <ul className="space-y-3 text-sm text-[#F5F1E8]/80">
              <li><Link href="/shop" className="hover:text-[#D8C7AE] transition-colors">Shop All</Link></li>
              <li><Link href="/categories" className="hover:text-[#D8C7AE] transition-colors">All Categories</Link></li>
              <li><Link href="/categories/premium-furniture" className="hover:text-[#D8C7AE] transition-colors">Premium Furniture</Link></li>
              <li><Link href="/categories/lighting-products" className="hover:text-[#D8C7AE] transition-colors">Lighting Products</Link></li>
              <li><Link href="/categories/home-decor" className="hover:text-[#D8C7AE] transition-colors">Home Decor</Link></li>
              <li><Link href="/categories/luxury-bedding" className="hover:text-[#D8C7AE] transition-colors">Luxury Bedding</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#D8C7AE] mb-5">
              Client Care
            </h3>
            <ul className="space-y-3 text-sm text-[#F5F1E8]/80">
              <li><Link href="/track-order" className="hover:text-[#D8C7AE] transition-colors">Track Your Order</Link></li>
              <li><Link href="/account" className="hover:text-[#D8C7AE] transition-colors">My Account</Link></li>
              <li><Link href="/wishlist" className="hover:text-[#D8C7AE] transition-colors">Wishlist</Link></li>
              <li><Link href="/faq" className="hover:text-[#D8C7AE] transition-colors">FAQs & Care</Link></li>
              <li><Link href="/contact" className="hover:text-[#D8C7AE] transition-colors">Contact Studio</Link></li>
              <li><Link href="/blog" className="hover:text-[#D8C7AE] transition-colors">Editorial Journal</Link></li>
            </ul>
          </div>

          {/* Studio Info */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#D8C7AE] mb-5">
              Atelier
            </h3>
            <ul className="space-y-3 text-sm text-[#F5F1E8]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#B89B62] shrink-0 mt-0.5 stroke-[1.5]" />
                <span>24, Khader Nawaz Khan Road, Nungambakkam, Chennai 600006</span>
              </li>
              <li>Tue – Sun: 11:00 AM – 7:30 PM IST</li>
              <li>concierge@auroraliving.in</li>
              <li>+91 98765 43210</li>
              <li className="pt-2">
                <Link href="/about" className="text-[#D8C7AE] editorial-link text-xs uppercase tracking-[0.16em]">
                  Our Story
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-[#36332F] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D8C7AE]/70">
          <p>© {new Date().getFullYear()} Aurora Living. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy-policy" className="hover:text-[#F5F1E8] transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[#F5F1E8] transition-colors">Terms & Conditions</Link>
            <Link href="/admin" className="hover:text-[#B89B62] transition-colors">Admin Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
