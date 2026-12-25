export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-14 lg:py-20 space-y-6">
      <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4A]">Legal</p>
      <h1 className="font-serif text-4xl sm:text-5xl font-normal">Privacy Policy</h1>
      <p className="text-xs text-[#5F5A52]">Effective Date: December 2026</p>

      <div className="space-y-5 text-sm leading-relaxed text-[#36332F] bg-white border border-[#E2D9CA] p-7 sm:p-10">
        <p>
          Aurora Living respects your privacy and is committed to protecting the personal data you share when browsing our store, creating an account, or placing an order.
        </p>
        <h2 className="font-serif text-2xl text-[#242424] pt-2">Information We Collect</h2>
        <p>
          We collect your name, email address, phone number, and shipping address solely to fulfill orders, provide order tracking updates, and respond to studio inquiries.
        </p>
        <h2 className="font-serif text-2xl text-[#242424] pt-2">Payments & Security</h2>
        <p>
          Online payments are processed securely through Razorpay. Aurora Living never stores your credit card numbers, CVV, or UPI PIN on our servers. Passwords are stored exclusively using salted bcrypt cryptographic hashes.
        </p>
        <h2 className="font-serif text-2xl text-[#242424] pt-2">Data Isolation & Control</h2>
        <p>
          Customer order records and addresses are strictly isolated per authenticated account. To request deletion or correction of your personal information, email concierge@auroraliving.in.
        </p>
        <p className="text-xs text-[#8B8378] pt-4 border-t border-[#E2D9CA]">
          Note: This is a portfolio simulation policy prepared for the Aurora Living Client Project 001. Consult legal counsel prior to commercial launch.
        </p>
      </div>
    </div>
  );
}
