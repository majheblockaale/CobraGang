export type MediaType = "movie" | "tv";

export interface MediaCard {
  id: number;
  type: MediaType;
  title: string;
  releaseDate: string | null;
  posterUrl: string | null;
  backdropUrl: string | null;
  overview: string;
  rating: number;
}

export interface MediaDetails extends MediaCard {
  imdbId: string | null;
  runtime: number | null;
  genres: string[];
  seasons: SeasonSummary[];
  tagline: string | null;
}

export interface SeasonSummary {
  seasonNumber: number;
  name: string;
  episodeCount: number;
  airDate: string | null;
  posterUrl: string | null;
}

export interface EpisodeSummary {
  episodeNumber: number;
  seasonNumber: number;
  name: string;
  airDate: string | null;
  overview: string;
  stillUrl: string | null;
  rating: number;
}

export type StreamResolution =
  | { kind: "embed"; url: string; provider: string }
  | { kind: "direct"; url: string; mime: string; provider: string };

export interface ApiError {
  error: string;
  status?: number;
}

export const isApiError = (v: unknown): v is ApiError =>
  typeof v === "object" &&
  v !== null &&
  "error" in v &&
  typeof (v as { error: unknown }).error === "string";
