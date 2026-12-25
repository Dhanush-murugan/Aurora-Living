export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 animate-pulse space-y-10">
      <div className="h-[52vh] bg-[#E8DEC9]/60 border border-[#E2D9CA]" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-[3/4] bg-[#E8DEC9]/60" />
            <div className="h-3 w-1/3 bg-[#E8DEC9]/60" />
            <div className="h-5 w-3/4 bg-[#E8DEC9]/60" />
          </div>
        ))}
      </div>
    </div>
  );
}
