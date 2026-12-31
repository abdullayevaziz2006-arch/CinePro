import {
  GENRES,
  STREAM_BIG_BUCK_BUNNY,
  STREAM_SINTEL,
  STREAM_TEARS_OF_STEEL,
} from "@/data/catalog";
import { CatalogItem, ProviderSlug } from "@/types/catalog";

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMG_W500 = "https://image.tmdb.org/t/p/w500";
const TMDB_IMG_W1280 = "https://image.tmdb.org/t/p/w1280";

interface TmdbMovieRaw {
  id: number;
  title?: string;
  original_title?: string;
  name?: string;
  original_name?: string;
  overview?: string;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  popularity?: number;
  poster_path?: string | null;
  backdrop_path?: string | null;
  genre_ids?: number[];
  origin_country?: string[];
  original_language?: string;
  adult?: boolean;
}

interface TmdbListResponse {
  results?: TmdbMovieRaw[];
}

const PROVIDERS_CYCLE: ProviderSlug[] = ["wink", "start", "viju", "original"];

let tmdbCache: { fetchedAt: number; items: CatalogItem[] } | null = null;
const CACHE_TTL_MS = 1000 * 60 * 15; // 15 minutes

export function isTmdbConfigured(): boolean {
  return Boolean(
    process.env.TMDB_READ_ACCESS_TOKEN?.trim() || process.env.TMDB_API_KEY?.trim()
  );
}

async function tmdbFetch<T>(path: string, params: Record<string, string> = {}): Promise<T | null> {
  const token = process.env.TMDB_READ_ACCESS_TOKEN?.trim();
  const apiKey = process.env.TMDB_API_KEY?.trim();
  if (!token && !apiKey) return null;

  const url = new URL(`${TMDB_BASE}${path}`);
  const language = process.env.TMDB_LANGUAGE?.trim() || "ru-RU";
  url.searchParams.set("language", language);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }
  if (!token && apiKey) {
    url.searchParams.set("api_key", apiKey);
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url.toString(), {
      headers,
      next: { revalidate: 900 },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function mapGenreIds(tmdbGenreIds: number[] = []): { ids: string[]; names: string[] } {
  const matched = GENRES.filter(
    (g) => g.tmdbId !== undefined && tmdbGenreIds.includes(g.tmdbId)
  );
  if (matched.length === 0) {
    return { ids: ["drama"], names: ["Drama"] };
  }
  return {
    ids: matched.map((g) => g.id),
    names: matched.map((g) => g.nameUz),
  };
}

function mapCountry(origin?: string[], lang?: string): string {
  const code = origin?.[0] || "";
  const map: Record<string, string> = {
    US: "AQSh",
    GB: "Buyuk Britaniya",
    JP: "Yaponiya",
    KR: "Janubiy Koreya",
    FR: "Fransiya",
    DE: "Germaniya",
    RU: "Rossiya",
    UZ: "O'zbekiston",
    TR: "Turkiya",
    IT: "Italiya",
    ES: "Ispaniya",
  };
  if (map[code]) return map[code];
  if (lang === "ja") return "Yaponiya";
  if (lang === "ko") return "Janubiy Koreya";
  if (lang === "ru") return "Rossiya";
  if (lang === "uz") return "O'zbekiston";
  return "AQSh";
}

function mapTmdbItem(
  raw: TmdbMovieRaw,
  target: "movies" | "series" | "cartoons" | "anime",
  index: number
): CatalogItem {
  const moduleIdMap = {
    movies: 3,
    series: 4,
    cartoons: 5,
    anime: 7,
  } as const;

  const contentTypeMap = {
    movies: "movie",
    series: "series",
    cartoons: "cartoon",
    anime: "anime",
  } as const;

  const dateStr = raw.release_date || raw.first_air_date || "2024-01-01";
  const year = Number(dateStr.slice(0, 4)) || 2024;
  const rating = Number((raw.vote_average ?? 7.4).toFixed(1));
  const kpRating = Number(Math.max(5.5, Math.min(9.5, rating - 0.1 + ((index % 3) * 0.1))).toFixed(1));
  const { ids, names } = mapGenreIds(raw.genre_ids);
  const title = raw.title || raw.name || "Nomsiz";
  const originalTitle = raw.original_title || raw.original_name || title;

  const id = `tmdb-${target}-${raw.id}`;
  const posterUrl = raw.poster_path
    ? `${TMDB_IMG_W500}${raw.poster_path}`
    : `/api/poster/${id}?title=${encodeURIComponent(title)}`;
  const backdropUrl = raw.backdrop_path
    ? `${TMDB_IMG_W1280}${raw.backdrop_path}`
    : posterUrl;

  const stream =
    target === "cartoons"
      ? STREAM_BIG_BUCK_BUNNY
      : target === "anime"
      ? STREAM_SINTEL
      : STREAM_TEARS_OF_STEEL;

  return {
    id,
    source: "tmdb",
    tmdbId: raw.id,
    module: target,
    moduleId: moduleIdMap[target],
    contentType: contentTypeMap[target],
    title,
    originalTitle,
    description:
      raw.overview?.trim() ||
      `${title} (${year}) — TMDB bazasidan jonli yuklangan kontent.`,
    year,
    country: mapCountry(raw.origin_country, raw.original_language),
    genres: ids,
    genreNames: names,
    ratingImdb: rating,
    ratingKp: kpRating,
    ageRating: raw.adult ? "18+" : target === "cartoons" ? "6+" : "16+",
    quality: rating >= 7.5 ? "4K UHD" : "Full HD",
    durationMinutes: target === "series" || target === "anime" ? 45 : 118,
    seasonsCount: target === "series" || target === "anime" ? 1 + (index % 4) : undefined,
    provider: PROVIDERS_CYCLE[index % PROVIDERS_CYCLE.length],
    isFree: index % 3 === 0,
    isUzbek: index % 2 === 0,
    downloadable: index % 2 === 0,
    languages: index % 2 === 0 ? ["O'zbekcha", "Русский", "English"] : ["Русский", "English"],
    cast: ["TMDB Verified Cast"],
    posterUrl,
    backdropUrl,
    hlsUrl: stream,
    accentColor: "#facc15",
    featured: target === "movies" && index < 3,
    popularity: Math.round(raw.popularity ?? 80),
  };
}

export async function fetchTmdbCatalog(): Promise<CatalogItem[]> {
  if (!isTmdbConfigured()) return [];
  if (tmdbCache && Date.now() - tmdbCache.fetchedAt < CACHE_TTL_MS) {
    return tmdbCache.items;
  }

  const [moviesRes, seriesRes, cartoonsRes, animeRes] = await Promise.all([
    tmdbFetch<TmdbListResponse>("/discover/movie", {
      sort_by: "popularity.desc",
      without_genres: "16", // Exclude animation from regular movies so cartoons/anime stay strictly separated
      page: "1",
    }),
    tmdbFetch<TmdbListResponse>("/discover/tv", {
      sort_by: "popularity.desc",
      without_genres: "16",
      page: "1",
    }),
    tmdbFetch<TmdbListResponse>("/discover/movie", {
      sort_by: "popularity.desc",
      with_genres: "16",
      without_original_language: "ja",
      page: "1",
    }),
    tmdbFetch<TmdbListResponse>("/discover/tv", {
      sort_by: "popularity.desc",
      with_genres: "16",
      with_original_language: "ja",
      page: "1",
    }),
  ]);

  const items: CatalogItem[] = [
    ...(moviesRes?.results?.slice(0, 18).map((r, i) => mapTmdbItem(r, "movies", i)) ?? []),
    ...(seriesRes?.results?.slice(0, 12).map((r, i) => mapTmdbItem(r, "series", i)) ?? []),
    ...(cartoonsRes?.results?.slice(0, 10).map((r, i) => mapTmdbItem(r, "cartoons", i)) ?? []),
    ...(animeRes?.results?.slice(0, 10).map((r, i) => mapTmdbItem(r, "anime", i)) ?? []),
  ];

  if (items.length > 0) {
    tmdbCache = { fetchedAt: Date.now(), items };
  }
  return items;
}

export async function fetchTmdbTrailerKey(
  tmdbId: number,
  mediaType: "movie" | "tv"
): Promise<string | undefined> {
  if (!isTmdbConfigured()) return undefined;

  const tryFetch = async (lang?: string) => {
    const token = process.env.TMDB_READ_ACCESS_TOKEN?.trim();
    const apiKey = process.env.TMDB_API_KEY?.trim();
    if (!token && !apiKey) return undefined;

    const url = new URL(`${TMDB_BASE}/${mediaType}/${tmdbId}/videos`);
    if (lang) url.searchParams.set("language", lang);
    if (!token && apiKey) url.searchParams.set("api_key", apiKey);

    const headers: Record<string, string> = { Accept: "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;

    try {
      const res = await fetch(url.toString(), {
        headers,
        next: { revalidate: 900 },
      });
      if (!res.ok) return undefined;
      const data = (await res.json()) as {
        results?: Array<{ site: string; type: string; key: string }>;
      };
      const yt = data.results?.filter((v) => v.site === "YouTube") ?? [];
      return (
        yt.find((v) => v.type === "Trailer")?.key ||
        yt.find((v) => v.type === "Teaser")?.key ||
        yt[0]?.key
      );
    } catch {
      return undefined;
    }
  };

  return (
    (await tryFetch("ru-RU")) ||
    (await tryFetch("en-US")) ||
    (await tryFetch(undefined))
  );
}
