import { NextResponse } from "next/server";
import { getSeasonEpisodes } from "@/lib/tmdb";
import type { ApiError, EpisodeSummary } from "@/lib/types";

export const runtime = "nodejs";

export const GET = async (
  request: Request,
): Promise<NextResponse<EpisodeSummary[] | ApiError>> => {
  const { searchParams } = new URL(request.url);
  const id = Number.parseInt(searchParams.get("id") ?? "", 10);
  const season = Number.parseInt(searchParams.get("season") ?? "", 10);

  if (!Number.isFinite(id) || id <= 0 || !Number.isFinite(season) || season < 0) {
    return NextResponse.json(
      { error: "Need numeric 'id' (tv show) and 'season'." },
      { status: 400 },
    );
  }

  try {
    const episodes = await getSeasonEpisodes(id, season);
    return NextResponse.json(episodes);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Episode lookup failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
};
