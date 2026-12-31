import { NextRequest, NextResponse } from "next/server";
import { queryCatalog } from "@/lib/filter-engine";
import {
  ModuleSlug,
  ProviderSlug,
  SortOption,
  VideoQuality,
} from "@/types/catalog";

const VALID_MODULES: ModuleSlug[] = [
  "all",
  "movies",
  "series",
  "cartoons",
  "uz-video",
  "anime",
  "concerts",
];

const VALID_PROVIDERS: ProviderSlug[] = [
  "wink",
  "start",
  "rizanova",
  "viju",
  "original",
];

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;

  const rawModule = (sp.get("module") || "all") as ModuleSlug;
  const moduleSlug: ModuleSlug = VALID_MODULES.includes(rawModule)
    ? rawModule
    : "all";

  const providers = (sp.get("providers") || "")
    .split(",")
    .map((p) => p.trim() as ProviderSlug)
    .filter((p) => VALID_PROVIDERS.includes(p));

  const genres = (sp.get("genres") || "")
    .split(",")
    .map((g) => g.trim())
    .filter(Boolean);

  const year = sp.get("year") ? Number(sp.get("year")) : undefined;
  const yearFrom = sp.get("yearFrom") ? Number(sp.get("yearFrom")) : undefined;
  const yearTo = sp.get("yearTo") ? Number(sp.get("yearTo")) : undefined;
  const country = sp.get("country") || undefined;
  const minImdb = sp.get("imdb") ? Number(sp.get("imdb")) : undefined;
  const minKp = sp.get("kp") ? Number(sp.get("kp")) : undefined;
  const quality = (sp.get("quality") || undefined) as VideoQuality | undefined;
  const isFree = sp.get("free") === "1" || sp.get("free") === "true";
  const isUzbek = sp.get("uzbek") === "1" || sp.get("uzbek") === "true";
  const downloadable =
    sp.get("downloadable") === "1" || sp.get("downloadable") === "true";
  const q = sp.get("q") || undefined;
  const sort = (sp.get("sort") || "popular") as SortOption;
  const page = sp.get("page") ? Number(sp.get("page")) : 1;
  const limit = sp.get("limit") ? Number(sp.get("limit")) : 36;

  const result = await queryCatalog(
    {
      module: moduleSlug,
      providers,
      genres,
      year: year && !Number.isNaN(year) ? year : undefined,
      yearFrom: yearFrom && !Number.isNaN(yearFrom) ? yearFrom : undefined,
      yearTo: yearTo && !Number.isNaN(yearTo) ? yearTo : undefined,
      country,
      minImdb: minImdb && !Number.isNaN(minImdb) ? minImdb : undefined,
      minKp: minKp && !Number.isNaN(minKp) ? minKp : undefined,
      quality,
      isFree,
      isUzbek,
      downloadable,
      q,
      sort,
      page: !Number.isNaN(page) ? page : 1,
      limit: !Number.isNaN(limit) ? limit : 24,
    },
    `${request.nextUrl.pathname}${request.nextUrl.search}`
  );

  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
    },
  });
}
