import { notFound } from "next/navigation";
import { getDetails } from "@/lib/tmdb";
import type { MediaType } from "@/lib/types";
import PlayerShell from "@/components/PlayerShell";
import ErrorAlert from "@/components/ErrorAlert";

interface PageProps {
  params: Promise<{ type: string; id: string }>;
}

const parseType = (v: string): MediaType | null =>
  v === "movie" || v === "tv" ? v : null;

const WatchPage = async ({ params }: PageProps) => {
  const { type: typeRaw, id: idRaw } = await params;
  const type = parseType(typeRaw);
  const id = Number.parseInt(idRaw, 10);
  if (!type || !Number.isFinite(id) || id <= 0) notFound();

  try {
    const details = await getDetails(type, id);
    return (
      <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
        <header className="flex flex-wrap items-baseline gap-3">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            {details.title}
          </h1>
          {details.releaseDate && (
            <span className="text-ink-400 text-sm">
              {details.releaseDate.slice(0, 4)}
            </span>
          )}
          {details.rating > 0 && (
            <span className="text-xs rounded-full px-2 py-0.5 bg-white/5 border border-white/10">
              ★ {details.rating.toFixed(1)}
            </span>
          )}
          {details.genres.slice(0, 3).map((g) => (
            <span
              key={g}
              className="text-[11px] text-ink-300 rounded-full px-2 py-0.5 bg-white/5 border border-white/10"
            >
              {g}
            </span>
          ))}
        </header>
        {details.tagline && (
          <p className="text-ink-300 italic max-w-3xl">{details.tagline}</p>
        )}
        <PlayerShell details={details} />
      </div>
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Lookup failed.";
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <ErrorAlert title="Could not load title" message={message} />
      </div>
    );
  }
};

export default WatchPage;
