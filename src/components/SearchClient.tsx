"use client";

import { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { isApiError, type MediaCard } from "@/lib/types";
import MediaGrid from "./MediaGrid";
import SkeletonGrid from "./SkeletonGrid";
import ErrorAlert from "./ErrorAlert";

const SearchClient = () => {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<MediaCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const debounced = useDebounce(query, 300);

  useEffect(() => {
    const controller = new AbortController();
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (debounced.trim()) params.set("q", debounced.trim());
        const res = await fetch(`/api/search?${params.toString()}`, {
          signal: controller.signal,
        });
        const data: unknown = await res.json();
        if (!res.ok) {
          setError(isApiError(data) ? data.error : `Search failed (${res.status}).`);
          setItems([]);
        } else if (Array.isArray(data)) {
          setItems(data as MediaCard[]);
        } else {
          setError("Unexpected response shape.");
          setItems([]);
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
  }, [debounced]);

  return (
    <div className="space-y-8">
      <div className="relative">
        <label htmlFor="q" className="sr-only">
          Search movies and TV
        </label>
        <input
          id="q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search movies & series…"
          autoComplete="off"
          spellCheck={false}
          className="w-full h-14 px-5 pr-14 rounded-2xl bg-ink-900/80 border border-white/10 focus:border-accent text-base placeholder:text-ink-400 transition"
        />
        <div className="absolute right-5 top-1/2 -translate-y-1/2 text-ink-400">
          {loading ? (
            <div className="h-4 w-4 rounded-full border-2 border-ink-500 border-t-accent animate-spin" />
          ) : (
            <kbd className="text-[11px] rounded-md px-1.5 py-0.5 bg-ink-800 border border-white/10">
              ⌘K
            </kbd>
          )}
        </div>
      </div>

      <section>
        <h2 className="text-sm uppercase tracking-widest text-ink-400 mb-4">
          {debounced.trim() ? `Results for “${debounced.trim()}”` : "Trending this week"}
        </h2>
        {error ? (
          <ErrorAlert message={error} />
        ) : loading ? (
          <SkeletonGrid />
        ) : (
          <MediaGrid items={items} />
        )}
      </section>
    </div>
  );
};

export default SearchClient;
