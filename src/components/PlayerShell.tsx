"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { isApiError, type MediaDetails, type StreamResolution } from "@/lib/types";
import SandboxedPlayer from "./SandboxedPlayer";
import NativeVideoPlayer from "./NativeVideoPlayer";
import EpisodeSelector from "./EpisodeSelector";
import ErrorAlert from "./ErrorAlert";

interface ProviderOption {
  id: string;
  label: string;
}

interface StreamResponse {
  resolution: StreamResolution;
  providers: ProviderOption[];
}

const PlayerShell = ({ details }: { details: MediaDetails }) => {
  const firstSeason = details.seasons[0]?.seasonNumber ?? 1;
  const [season, setSeason] = useState<number>(firstSeason);
  const [episode, setEpisode] = useState<number>(1);
  const [providerId, setProviderId] = useState<string | null>(null);
  const [data, setData] = useState<StreamResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const url = useMemo(() => {
    const params = new URLSearchParams();
    params.set("type", details.type);
    params.set("id", String(details.id));
    if (details.type === "tv") {
      params.set("season", String(season));
      params.set("episode", String(episode));
    }
    if (providerId) params.set("provider", providerId);
    return `/api/stream?${params.toString()}`;
  }, [details.type, details.id, season, episode, providerId]);

  useEffect(() => {
    const controller = new AbortController();
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(url, { signal: controller.signal });
        const json: unknown = await res.json();
        if (!res.ok) {
          setError(isApiError(json) ? json.error : `Stream lookup failed (${res.status}).`);
          setData(null);
          return;
        }
        setData(json as StreamResponse);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Network error.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void run();
    return () => controller.abort();
  }, [url]);

  const onSelectEpisode = useCallback((s: number, e: number) => {
    setSeason(s);
    setEpisode(e);
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_22rem] gap-6">
      <div className="space-y-4">
        {error ? (
          <div className="aspect-video rounded-2xl border border-red-500/30 bg-red-500/10 flex items-center justify-center p-6">
            <ErrorAlert title="Stream unavailable" message={error} />
          </div>
        ) : loading || !data ? (
          <div className="aspect-video rounded-2xl bg-ink-900 border border-white/5 flex items-center justify-center">
            <div className="h-6 w-6 rounded-full border-2 border-ink-500 border-t-accent animate-spin" />
          </div>
        ) : data.resolution.kind === "embed" ? (
          <SandboxedPlayer src={data.resolution.url} title={details.title} />
        ) : (
          <NativeVideoPlayer
            src={data.resolution.url}
            mime={data.resolution.mime}
            poster={details.backdropUrl}
            title={details.title}
          />
        )}

        {data && data.providers.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-ink-400 mr-1">Source:</span>
            {data.providers.map((p) => {
              const active = (providerId ?? data.resolution.provider) === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProviderId(p.id)}
                  className={
                    "rounded-full px-3 py-1 border transition " +
                    (active
                      ? "border-accent bg-accent/15 text-ink-100"
                      : "border-white/10 bg-ink-900 text-ink-300 hover:bg-ink-800")
                  }
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        )}

        <p className="text-[11px] text-ink-500">
          Playback frame uses{" "}
          <code className="text-ink-300">
            sandbox=&quot;allow-scripts allow-same-origin allow-forms allow-presentation&quot;
          </code>
          . Pop-ups and pop-unders are blocked at the browser level.
        </p>
      </div>

      <aside className="space-y-4">
        {details.type === "tv" ? (
          details.seasons.length > 0 ? (
            <EpisodeSelector
              tvId={details.id}
              seasons={details.seasons}
              current={{ season, episode }}
              onSelect={onSelectEpisode}
            />
          ) : (
            <p className="text-sm text-ink-400">No season data available.</p>
          )
        ) : (
          <div className="rounded-xl border border-white/5 bg-ink-900/60 p-4 space-y-2 text-sm">
            <p className="text-ink-300 font-medium">About this film</p>
            <p className="text-ink-400 text-xs leading-relaxed">{details.overview}</p>
          </div>
        )}
      </aside>
    </div>
  );
};

export default PlayerShell;
