import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="bg-[#F5F1E8]">
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#9B7F4A]">Our Story</p>
          <h1 className="font-serif text-4xl sm:text-6xl leading-[1.08] font-normal">
            Quiet objects built to stay for decades.
          </h1>
          <p className="text-[15px] text-[#5F5A52] leading-relaxed">
            Founded by Varsha in Chennai, Aurora Living began with a simple frustration: finding calm, architectural home furniture and tactile decor in India without loud ornament or disposable quality.
          </p>
          <p className="text-[15px] text-[#5F5A52] leading-relaxed">
            Every collection starts from honest materials—honed Roman travertine, European white oak, stone-washed Belgian flax, and hand-thrown matte stoneware. We partner with small artisan ateliers and inspect every finish before it leaves our studio.
          </p>
          <div className="pt-2 flex gap-4">
            <Link
              href="/shop"
              className="px-7 py-3.5 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.2em] inline-flex items-center gap-2"
            >
              Explore Collection <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/contact"
              className="px-7 py-3.5 border border-[#242424] text-[#242424] text-[11px] uppercase tracking-[0.2em]"
            >
              Visit Studio
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="aspect-[4/5] border border-[#E2D9CA] overflow-hidden bg-white">
            <img
              src="/images/about-studio.png"
              alt="Aurora Living design studio and materials"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="bg-white border-y border-[#E2D9CA]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 grid grid-cols-1 md:grid-cols-3 gap-10">
          {[
            { num: "01", title: "Honest Materials", desc: "FSC-certified solid oak, unbleached linen, mineral plaster, and naturally veined stone—no faux veneers." },
            { num: "02", title: "Restrained Proportion", desc: "Inspired by Nordic utility and Mediterranean warmth so each piece harmonizes effortlessly." },
            { num: "03", title: "Small-Batch Care", desc: "Every shipment is individually crated, insured across India, and supported directly by our concierge." },
          ].map((item) => (
            <div key={item.num} className="space-y-3">
              <span className="font-serif text-3xl text-[#B89B62]">{item.num}</span>
              <h2 className="font-serif text-2xl">{item.title}</h2>
              <p className="text-sm text-[#5F5A52] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
