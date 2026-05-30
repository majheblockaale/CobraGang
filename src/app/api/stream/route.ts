import { NextResponse } from "next/server";
import { getExternalIds } from "@/lib/tmdb";
import {
  EMBED_PROVIDERS,
  getDefaultProvider,
  resolveEmbed,
} from "@/lib/stream-sources";
import type { ApiError, MediaType, StreamResolution } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const parseType = (v: string | null): MediaType | null =>
  v === "movie" || v === "tv" ? v : null;

const parseIntOrNull = (v: string | null): number | null => {
  if (v == null) return null;
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? n : null;
};

export interface StreamResponse {
  resolution: StreamResolution;
  providers: { id: string; label: string }[];
}

export const GET = async (
  request: Request,
): Promise<NextResponse<StreamResponse | ApiError>> => {
  const { searchParams } = new URL(request.url);
  const type = parseType(searchParams.get("type"));
  const id = parseIntOrNull(searchParams.get("id"));
  const season = parseIntOrNull(searchParams.get("season"));
  const episode = parseIntOrNull(searchParams.get("episode"));
  const providerId = searchParams.get("provider");

  if (!type || id == null || id <= 0) {
    return NextResponse.json(
      { error: "Need 'type' (movie|tv) and numeric 'id'." },
      { status: 400 },
    );
  }
  if (type === "tv" && (season == null || episode == null)) {
    return NextResponse.json(
      { error: "TV streams require 'season' and 'episode'." },
      { status: 400 },
    );
  }

  let imdbId: string | null = null;
  try {
    imdbId = await getExternalIds(type, id);
  } catch {
    // Non-fatal: providers can fall back to the TMDB id.
  }

  const chosen = providerId ?? getDefaultProvider().id;
  const resolution = resolveEmbed(
    {
      type,
      tmdbId: id,
      imdbId,
      season: season ?? undefined,
      episode: episode ?? undefined,
    },
    chosen,
  );

  if (!resolution) {
    return NextResponse.json(
      { error: "No stream could be resolved for this title with the selected provider." },
      { status: 404 },
    );
  }

  return NextResponse.json(
    {
      resolution,
      providers: EMBED_PROVIDERS.map((p) => ({ id: p.id, label: p.label })),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
};
