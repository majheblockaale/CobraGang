import { env } from "./env";
import type {
  EpisodeSummary,
  MediaCard,
  MediaDetails,
  MediaType,
  SeasonSummary,
} from "./types";

const BASE = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p";

const posterUrl = (path: string | null, size: "w342" | "w500" = "w500"): string | null =>
  path ? `${IMG}/${size}${path}` : null;

const backdropUrl = (path: string | null): string | null =>
  path ? `${IMG}/w1280${path}` : null;

const stillUrl = (path: string | null): string | null =>
  path ? `${IMG}/w300${path}` : null;

interface TMDBSearchResultRaw {
  page: number;
  results: TMDBSearchItemRaw[];
  total_pages: number;
  total_results: number;
}

interface TMDBSearchItemRaw {
  id: number;
  media_type: MediaType | "person";
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview?: string;
  vote_average?: number;
}

interface TMDBExternalIdsRaw {
  imdb_id: string | null;
}

interface TMDBGenreRaw {
  id: number;
  name: string;
}

interface TMDBSeasonRaw {
  season_number: number;
  name: string;
  episode_count: number;
  air_date: string | null;
  poster_path: string | null;
}

interface TMDBMovieDetailsRaw {
  id: number;
  title: string;
  overview: string;
  release_date: string | null;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  runtime: number | null;
  tagline: string | null;
  genres: TMDBGenreRaw[];
  external_ids?: TMDBExternalIdsRaw;
}

interface TMDBTvDetailsRaw {
  id: number;
  name: string;
  overview: string;
  first_air_date: string | null;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  episode_run_time: number[];
  tagline: string | null;
  genres: TMDBGenreRaw[];
  seasons: TMDBSeasonRaw[];
  external_ids?: TMDBExternalIdsRaw;
}

interface TMDBEpisodeRaw {
  episode_number: number;
  season_number: number;
  name: string;
  air_date: string | null;
  overview: string;
  still_path: string | null;
  vote_average: number;
}

interface TMDBSeasonDetailsRaw {
  season_number: number;
  episodes: TMDBEpisodeRaw[];
}

const fetchTMDB = async <T>(path: string, params: Record<string, string> = {}): Promise<T> => {
  const url = new URL(`${BASE}${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

  const key = env.TMDB_API_KEY;
  const isBearer = key.length > 40;

  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (isBearer) {
    headers.Authorization = `Bearer ${key}`;
  } else {
    url.searchParams.set("api_key", key);
  }

  const res = await fetch(url.toString(), {
    headers,
    next: { revalidate: 60 * 10 },
  });

  if (!res.ok) {
    throw new Error(`TMDB ${path} ${res.status}: ${res.statusText}`);
  }
  return (await res.json()) as T;
};

const toCard = (raw: TMDBSearchItemRaw): MediaCard | null => {
  if (raw.media_type !== "movie" && raw.media_type !== "tv") return null;
  return {
    id: raw.id,
    type: raw.media_type,
    title: raw.title ?? raw.name ?? "Untitled",
    releaseDate: raw.release_date ?? raw.first_air_date ?? null,
    posterUrl: posterUrl(raw.poster_path),
    backdropUrl: backdropUrl(raw.backdrop_path),
    overview: raw.overview ?? "",
    rating: raw.vote_average ?? 0,
  };
};

export const searchMulti = async (query: string): Promise<MediaCard[]> => {
  if (!query.trim()) return [];
  const raw = await fetchTMDB<TMDBSearchResultRaw>("/search/multi", {
    query,
    include_adult: "false",
    language: "en-US",
    page: "1",
  });
  return raw.results
    .map(toCard)
    .filter((c): c is MediaCard => c !== null)
    .sort((a, b) => b.rating - a.rating);
};

export const trendingThisWeek = async (): Promise<MediaCard[]> => {
  const raw = await fetchTMDB<TMDBSearchResultRaw>("/trending/all/week", {
    language: "en-US",
  });
  return raw.results.map(toCard).filter((c): c is MediaCard => c !== null);
};

export const getMovieDetails = async (id: number): Promise<MediaDetails> => {
  const raw = await fetchTMDB<TMDBMovieDetailsRaw>(`/movie/${id}`, {
    append_to_response: "external_ids",
    language: "en-US",
  });
  return {
    id: raw.id,
    type: "movie",
    title: raw.title,
    overview: raw.overview,
    releaseDate: raw.release_date,
    posterUrl: posterUrl(raw.poster_path),
    backdropUrl: backdropUrl(raw.backdrop_path),
    rating: raw.vote_average,
    runtime: raw.runtime,
    tagline: raw.tagline,
    genres: raw.genres.map((g) => g.name),
    imdbId: raw.external_ids?.imdb_id ?? null,
    seasons: [],
  };
};

const toSeason = (raw: TMDBSeasonRaw): SeasonSummary => ({
  seasonNumber: raw.season_number,
  name: raw.name,
  episodeCount: raw.episode_count,
  airDate: raw.air_date,
  posterUrl: posterUrl(raw.poster_path, "w342"),
});

export const getTvDetails = async (id: number): Promise<MediaDetails> => {
  const raw = await fetchTMDB<TMDBTvDetailsRaw>(`/tv/${id}`, {
    append_to_response: "external_ids",
    language: "en-US",
  });
  return {
    id: raw.id,
    type: "tv",
    title: raw.name,
    overview: raw.overview,
    releaseDate: raw.first_air_date,
    posterUrl: posterUrl(raw.poster_path),
    backdropUrl: backdropUrl(raw.backdrop_path),
    rating: raw.vote_average,
    runtime: raw.episode_run_time[0] ?? null,
    tagline: raw.tagline,
    genres: raw.genres.map((g) => g.name),
    imdbId: raw.external_ids?.imdb_id ?? null,
    seasons: raw.seasons.filter((s) => s.season_number > 0).map(toSeason),
  };
};

export const getDetails = async (
  type: MediaType,
  id: number,
): Promise<MediaDetails> => {
  return type === "movie" ? getMovieDetails(id) : getTvDetails(id);
};

export const getSeasonEpisodes = async (
  tvId: number,
  seasonNumber: number,
): Promise<EpisodeSummary[]> => {
  const raw = await fetchTMDB<TMDBSeasonDetailsRaw>(
    `/tv/${tvId}/season/${seasonNumber}`,
    { language: "en-US" },
  );
  return raw.episodes.map((e) => ({
    episodeNumber: e.episode_number,
    seasonNumber: e.season_number,
    name: e.name,
    airDate: e.air_date,
    overview: e.overview,
    stillUrl: stillUrl(e.still_path),
    rating: e.vote_average,
  }));
};

export const getExternalIds = async (
  type: MediaType,
  id: number,
): Promise<string | null> => {
  const raw = await fetchTMDB<TMDBExternalIdsRaw>(
    `/${type}/${id}/external_ids`,
  );
  return raw.imdb_id;
};
