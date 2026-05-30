import { NextResponse } from "next/server";
import { getDetails } from "@/lib/tmdb";
import type { ApiError, MediaDetails, MediaType } from "@/lib/types";

export const runtime = "nodejs";

const parseType = (v: string | null): MediaType | null =>
  v === "movie" || v === "tv" ? v : null;

export const GET = async (request: Request): Promise<NextResponse<MediaDetails | ApiError>> => {
  const { searchParams } = new URL(request.url);
  const type = parseType(searchParams.get("type"));
  const idRaw = searchParams.get("id");
  const id = idRaw ? Number.parseInt(idRaw, 10) : NaN;

  if (!type || !Number.isFinite(id) || id <= 0) {
    return NextResponse.json(
      { error: "Missing or invalid 'type' (movie|tv) and numeric 'id'." },
      { status: 400 },
    );
  }

  try {
    const details = await getDetails(type, id);
    return NextResponse.json(details);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Lookup failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
};
