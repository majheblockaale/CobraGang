const SkeletonCard = () => (
  <div className="animate-pulse">
    <div className="aspect-[2/3] rounded-xl bg-ink-800" />
    <div className="h-3 mt-3 w-3/4 rounded bg-ink-800" />
    <div className="h-3 mt-2 w-1/2 rounded bg-ink-800" />
  </div>
);

const SkeletonGrid = ({ count = 12 }: { count?: number }) => (
  <div className="grid gap-5 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);

export default SkeletonGrid;
