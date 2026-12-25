import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center text-center px-5 py-20">
      <p className="text-[11px] uppercase tracking-[0.24em] text-[#9B7F4A]">Error 404</p>
      <h1 className="font-serif text-4xl sm:text-6xl mt-3 font-normal">Page not found</h1>
      <p className="mt-4 text-sm text-[#5F5A52] max-w-md">
        The piece or journal entry you are looking for may have moved or been archived.
      </p>
      <Link
        href="/shop"
        className="mt-8 px-8 py-3.5 bg-[#242424] text-[#F5F1E8] text-[11px] uppercase tracking-[0.2em] hover:bg-[#36332F] transition-colors"
      >
        Return to Collection
      </Link>
    </div>
  );
}
