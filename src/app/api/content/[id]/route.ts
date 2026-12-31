import { NextRequest, NextResponse } from "next/server";
import { getCatalogItemById } from "@/lib/filter-engine";
import { fetchTmdbTrailerKey } from "@/lib/tmdb";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { item, similar } = await getCatalogItemById(id);

  if (!item) {
    return NextResponse.json(
      { error: "Kontent topilmadi", id },
      { status: 404 }
    );
  }

  let youtubeTrailerKey = item.youtubeTrailerKey;
  if (!youtubeTrailerKey && item.tmdbId) {
    const mediaType =
      item.module === "series" || item.module === "anime" ? "tv" : "movie";
    youtubeTrailerKey = await fetchTmdbTrailerKey(item.tmdbId, mediaType);
  }

  return NextResponse.json({
    item: { ...item, youtubeTrailerKey },
    similar,
  });
}
