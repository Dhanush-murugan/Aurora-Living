import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { SearchModal } from "@/components/layout/SearchModal";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { ToastStack } from "@/components/layout/ToastStack";

export const metadata: Metadata = {
  title: {
    default: "Aurora Living — Luxury Minimalist Home & Lifestyle",
    template: "%s | Aurora Living",
  },
  description:
    "Discover sculptural furniture, natural travertine decor, alabaster lighting, Belgian linen bedding, and curated botanicals shaped for calm modern living.",
  keywords: [
    "luxury furniture India",
    "minimalist home decor",
    "travertine coffee table",
    "Belgian linen bedding",
    "Aurora Living",
  ],
  openGraph: {
    title: "Aurora Living — Luxury Minimalist Home & Lifestyle",
    description:
      "Timeless furniture, natural stone, lighting, and linen crafted for serene modern interiors.",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=DM+Sans:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#F5F1E8] text-[#242424] font-sans">
        <StoreProvider>
          <Navbar />
          <CartDrawer />
          <SearchModal />
          <main className="flex-1">{children}</main>
          <Footer />
          <WhatsAppFloat />
          <ToastStack />
        </StoreProvider>
      </body>
    </html>
  );
}
