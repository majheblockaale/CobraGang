"use client";

import { useEffect, useState } from "react";
import { isApiError, type EpisodeSummary, type SeasonSummary } from "@/lib/types";

interface EpisodeSelectorProps {
  tvId: number;
  seasons: SeasonSummary[];
  current: { season: number; episode: number };
  onSelect: (season: number, episode: number) => void;
}

const EpisodeSelector = ({ tvId, seasons, current, onSelect }: EpisodeSelectorProps) => {
  const [season, setSeason] = useState<number>(current.season);
  const [episodes, setEpisodes] = useState<EpisodeSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/episodes?id=${tvId}&season=${season}`, {
          signal: controller.signal,
        });
        const data: unknown = await res.json();
        if (!res.ok) {
          setError(isApiError(data) ? data.error : `Failed (${res.status}).`);
          setEpisodes([]);
        } else if (Array.isArray(data)) {
          setEpisodes(data as EpisodeSummary[]);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Network error.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void run();
    return () => controller.abort();
  }, [tvId, season]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <label htmlFor="season-select" className="text-sm text-ink-300">
          Season
        </label>
        <select
          id="season-select"
          value={season}
          onChange={(e) => setSeason(Number(e.target.value))}
          className="rounded-lg bg-ink-800 border border-white/10 px-3 py-1.5 text-sm focus:border-accent transition"
        >
          {seasons.map((s) => (
            <option key={s.seasonNumber} value={s.seasonNumber}>
              {s.name} · {s.episodeCount} ep
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <p className="text-sm text-red-300">{error}</p>
      ) : loading ? (
        <p className="text-sm text-ink-400">Loading episodes…</p>
      ) : (
        <ul className="grid gap-2 max-h-[28rem] overflow-y-auto pr-2">
          {episodes.map((e) => {
            const active = current.season === e.seasonNumber && current.episode === e.episodeNumber;
            return (
              <li key={`${e.seasonNumber}-${e.episodeNumber}`}>
                <button
                  type="button"
                  onClick={() => onSelect(e.seasonNumber, e.episodeNumber)}
                  className={
                    "w-full text-left rounded-lg px-3 py-2 border transition " +
                    (active
                      ? "border-accent/60 bg-accent/10"
                      : "border-white/5 bg-ink-900/60 hover:bg-ink-800")
                  }
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-medium">
                      <span className="text-ink-400 mr-2">E{e.episodeNumber}</span>
                      {e.name}
                    </span>
                    {e.airDate && (
                      <span className="text-[11px] text-ink-400 tabular-nums">{e.airDate}</span>
                    )}
                  </div>
                  {e.overview && (
                    <p className="text-xs text-ink-400 mt-1 line-clamp-2">{e.overview}</p>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default EpisodeSelector;
