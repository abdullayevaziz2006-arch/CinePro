import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdminUser } from "@/lib/admin-auth";
import { hasPermission } from "@/lib/studio-store";
import { isTmdbConfigured } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  const user = await getCurrentAdminUser();
  if (!hasPermission(user, "content.create")) {
    return NextResponse.json({ error: "Ruxsat yo‘q" }, { status: 403 });
  }
  if (!isTmdbConfigured()) {
    return NextResponse.json({ results: [] });
  }

  const q = (request.nextUrl.searchParams.get("q") || "").trim();
  const type = request.nextUrl.searchParams.get("type") === "tv" ? "tv" : "movie";
  if (q.length < 2) return NextResponse.json({ results: [] });

  const token = process.env.TMDB_READ_ACCESS_TOKEN?.trim();
  const apiKey = process.env.TMDB_API_KEY?.trim();
  const url = new URL(`https://api.themoviedb.org/3/search/${type}`);
  url.searchParams.set("query", q);
  url.searchParams.set("language", process.env.TMDB_LANGUAGE || "ru-RU");
  if (!token && apiKey) url.searchParams.set("api_key", apiKey);

  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const res = await fetch(url.toString(), { headers });
    if (!res.ok) return NextResponse.json({ results: [] });
    const json = (await res.json()) as {
      results?: Array<{
        id: number;
        title?: string;
        name?: string;
        original_title?: string;
        original_name?: string;
        overview?: string;
        release_date?: string;
        first_air_date?: string;
        vote_average?: number;
        poster_path?: string | null;
        backdrop_path?: string | null;
      }>;
    };

    const results = (json.results || []).slice(0, 6).map((r) => ({
      tmdbId: r.id,
      title: r.title || r.name || "",
      originalTitle: r.original_title || r.original_name || "",
      description: r.overview || "",
      year: Number((r.release_date || r.first_air_date || "2025").slice(0, 4)) || 2025,
      ratingImdb: Number((r.vote_average || 7.5).toFixed(1)),
      posterUrl: r.poster_path
        ? `https://image.tmdb.org/t/p/w500${r.poster_path}`
        : "",
      backdropUrl: r.backdrop_path
        ? `https://image.tmdb.org/t/p/w1280${r.backdrop_path}`
        : "",
    }));

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [] });
  }
}
