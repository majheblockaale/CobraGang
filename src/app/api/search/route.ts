import { NextResponse } from "next/server";
import { searchMulti, trendingThisWeek } from "@/lib/tmdb";
import type { ApiError, MediaCard } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = async (request: Request): Promise<NextResponse<MediaCard[] | ApiError>> => {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  try {
    const results = q.length === 0 ? await trendingThisWeek() : await searchMulti(q);
    return NextResponse.json(results, {
      headers: {
        "Cache-Control": "private, max-age=30",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Search failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
};
