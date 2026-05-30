import Link from "next/link";
import type { MediaCard as MediaCardType } from "@/lib/types";

const year = (iso: string | null): string => (iso ? iso.slice(0, 4) : "—");

const MediaCard = ({ item }: { item: MediaCardType }) => (
  <Link
    href={`/watch/${item.type}/${item.id}`}
    className="group block"
    aria-label={`Open ${item.title}`}
  >
    <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-ink-800 border border-white/5 transition group-hover:border-accent/50 group-hover:shadow-glow">
      {item.posterUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.posterUrl}
          alt={`${item.title} poster`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="h-full w-full flex items-center justify-center text-ink-400 text-sm px-3 text-center">
          {item.title}
        </div>
      )}
      <span className="absolute top-2 left-2 text-[10px] uppercase tracking-wider rounded-md px-1.5 py-0.5 bg-black/60 backdrop-blur-sm border border-white/10">
        {item.type === "movie" ? "Film" : "Series"}
      </span>
      {item.rating > 0 && (
        <span className="absolute top-2 right-2 text-[10px] rounded-md px-1.5 py-0.5 bg-black/60 backdrop-blur-sm border border-white/10">
          ★ {item.rating.toFixed(1)}
        </span>
      )}
    </div>
    <div className="mt-3 space-y-0.5">
      <p className="text-sm font-medium line-clamp-1 group-hover:text-accent transition">
        {item.title}
      </p>
      <p className="text-xs text-ink-400">{year(item.releaseDate)}</p>
    </div>
  </Link>
);

export default MediaCard;
