import type { MediaCard as MediaCardType } from "@/lib/types";
import MediaCard from "./MediaCard";

interface MediaGridProps {
  items: MediaCardType[];
  emptyMessage?: string;
}

const MediaGrid = ({ items, emptyMessage = "Nothing matched your search." }: MediaGridProps) => {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-white/5 bg-ink-900/40 px-6 py-12 text-center text-ink-300">
        {emptyMessage}
      </div>
    );
  }
  return (
    <div className="grid gap-5 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {items.map((item) => (
        <MediaCard key={`${item.type}-${item.id}`} item={item} />
      ))}
    </div>
  );
};

export default MediaGrid;
