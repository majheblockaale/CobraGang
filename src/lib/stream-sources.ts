import type { MediaType, StreamResolution } from "./types";

export interface EmbedRequest {
  type: MediaType;
  tmdbId: number;
  imdbId: string | null;
  season?: number;
  episode?: number;
}

export interface EmbedProvider {
  id: string;
  label: string;
  host: string;
  build(req: EmbedRequest): string | null;
}

const vidsrcTo: EmbedProvider = {
  id: "vidsrc_to",
  label: "vidsrc.to",
  host: "vidsrc.to",
  build: ({ type, tmdbId, imdbId, season, episode }) => {
    const ref = imdbId ?? String(tmdbId);
    if (type === "movie") return `https://vidsrc.to/embed/movie/${ref}`;
    if (season == null || episode == null) return null;
    return `https://vidsrc.to/embed/tv/${ref}/${season}/${episode}`;
  },
};

const vidsrcXyz: EmbedProvider = {
  id: "vidsrc_xyz",
  label: "vidsrc.xyz",
  host: "vidsrc.xyz",
  build: ({ type, tmdbId, season, episode }) => {
    const base = "https://vidsrc.xyz/embed";
    if (type === "movie") return `${base}/movie?tmdb=${tmdbId}`;
    if (season == null || episode == null) return null;
    return `${base}/tv?tmdb=${tmdbId}&season=${season}&episode=${episode}`;
  },
};

const twoEmbed: EmbedProvider = {
  id: "twoembed",
  label: "2embed",
  host: "www.2embed.cc",
  build: ({ type, tmdbId, season, episode }) => {
    if (type === "movie") return `https://www.2embed.cc/embed/${tmdbId}`;
    if (season == null || episode == null) return null;
    return `https://www.2embed.cc/embedtv/${tmdbId}&s=${season}&e=${episode}`;
  },
};

const ALL_PROVIDERS: readonly EmbedProvider[] = [vidsrcTo, vidsrcXyz, twoEmbed];

const allowed = (): readonly EmbedProvider[] => {
  const raw = process.env.EMBED_PROVIDERS;
  if (!raw) return ALL_PROVIDERS;
  const ids = new Set(
    raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  );
  const list = ALL_PROVIDERS.filter((p) => ids.has(p.id));
  return list.length > 0 ? list : ALL_PROVIDERS;
};

export const EMBED_PROVIDERS: readonly EmbedProvider[] = allowed();

export const getProvider = (id: string | null): EmbedProvider | null => {
  if (!id) return null;
  return EMBED_PROVIDERS.find((p) => p.id === id) ?? null;
};

export const getDefaultProvider = (): EmbedProvider => {
  const wanted = process.env.EMBED_DEFAULT?.trim();
  const fallback = EMBED_PROVIDERS[0];
  if (!fallback) {
    throw new Error("No embed providers configured.");
  }
  if (wanted) {
    const found = EMBED_PROVIDERS.find((p) => p.id === wanted);
    if (found) return found;
  }
  return fallback;
};

export const resolveEmbed = (
  req: EmbedRequest,
  providerId: string | null,
): StreamResolution | null => {
  const provider = getProvider(providerId) ?? getDefaultProvider();
  const url = provider.build(req);
  if (!url) return null;
  return { kind: "embed", url, provider: provider.id };
};
