import {
  GENRES,
  LOCAL_CATALOG,
  MODULES,
  PROVIDERS,
  getModuleConfig,
} from "@/data/catalog";
import { fetchTmdbCatalog, isTmdbConfigured } from "@/lib/tmdb";
import { readStoreAsync } from "@/lib/studio-store";
import {
  CatalogApiResponse,
  CatalogItem,
  FacetCounts,
  FilterQuery,
  ModuleSlug,
  ProviderSlug,
} from "@/types/catalog";

async function applyStudioStore(baseItems: CatalogItem[]): Promise<CatalogItem[]> {
  const store = await readStoreAsync();
  const deleted = new Set(store.deletedIds);
  const combined = [...store.customItems, ...baseItems].filter(
    (item) => !deleted.has(item.id)
  );

  // Deduplicate by id (customItems win) and apply media/meta overrides
  const seen = new Set<string>();
  const merged: CatalogItem[] = [];
  for (const item of combined) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    const ov = store.overrides[item.id];
    if (!ov) {
      merged.push(item);
    } else {
      merged.push({
        ...item,
        ...(ov.title ? { title: ov.title } : {}),
        ...(ov.description ? { description: ov.description } : {}),
        ...(ov.posterUrl ? { posterUrl: ov.posterUrl } : {}),
        ...(ov.backdropUrl ? { backdropUrl: ov.backdropUrl } : {}),
        ...(ov.hlsUrl ? { hlsUrl: ov.hlsUrl } : {}),
        ...(ov.youtubeTrailerKey !== undefined
          ? { youtubeTrailerKey: ov.youtubeTrailerKey || undefined }
          : {}),
      });
    }
  }
  return merged;
}

export async function getAllCatalogItems(): Promise<{
  items: CatalogItem[];
  tmdbActive: boolean;
}> {
  const tmdbConfigured = isTmdbConfigured();
  if (!tmdbConfigured) {
    return { items: await applyStudioStore(LOCAL_CATALOG), tmdbActive: false };
  }

  const tmdbItems = await fetchTmdbCatalog();
  if (tmdbItems.length === 0) {
    return { items: await applyStudioStore(LOCAL_CATALOG), tmdbActive: false };
  }

  // Keep Uzbek movies, Uz Video, and Concerts from LOCAL_CATALOG + live TMDB international catalog
  const localUzbekAndConcerts = LOCAL_CATALOG.filter(
    (item) =>
      item.country === "O'zbekiston" ||
      item.module === "uz-video" ||
      item.module === "concerts"
  );

  return {
    items: await applyStudioStore([...tmdbItems, ...localUzbekAndConcerts]),
    tmdbActive: true,
  };
}

/**
 * STRICT MODULE FILTERING ENGINE
 * Fixes the exact Cinerama bug where module_id=3 (Filmlar) leaked module_id=6 (Uz Video / RizaNova concerts).
 * Every module strictly enforces BOTH `moduleId` AND `allowedContentTypes`.
 */
export async function queryCatalog(
  query: FilterQuery,
  requestUrl: string
): Promise<CatalogApiResponse> {
  const started = performance.now();
  const { items: allItems, tmdbActive } = await getAllCatalogItems();
  const moduleCfg = getModuleConfig(query.module);

  // 1. Module counts across the whole catalog (for tab badges)
  const byModule: Record<ModuleSlug, number> = {
    all: allItems.length,
    movies: 0,
    series: 0,
    cartoons: 0,
    "uz-video": 0,
    anime: 0,
    concerts: 0,
  };
  for (const item of allItems) {
    byModule[item.module] = (byModule[item.module] ?? 0) + 1;
  }

  // 2. STRICT module isolation step
  const moduleScopedItems =
    moduleCfg.slug === "all"
      ? allItems
      : allItems.filter(
          (item) =>
            item.module === moduleCfg.slug &&
            item.moduleId === moduleCfg.moduleId &&
            moduleCfg.allowedContentTypes.includes(item.contentType)
        );

  // Track which content types were strictly excluded from this module (for Diagnostics!)
  const excludedLeakedTypes =
    moduleCfg.slug === "all"
      ? []
      : Array.from(
          new Set(
            allItems
              .filter((i) => !moduleCfg.allowedContentTypes.includes(i.contentType))
              .map((i) => i.contentType)
          )
        );

  // 3. Provider counts within current module
  const byProvider: Record<ProviderSlug, number> = {
    wink: 0,
    start: 0,
    rizanova: 0,
    viju: 0,
    original: 0,
  };
  for (const item of moduleScopedItems) {
    byProvider[item.provider] = (byProvider[item.provider] ?? 0) + 1;
  }

  // 4. Contextual genres for this module ONLY (Concerts genre never appears inside Filmlar!)
  const contextualGenres =
    moduleCfg.slug === "all"
      ? GENRES
      : GENRES.filter((g) => g.modules.includes(moduleCfg.slug as Exclude<ModuleSlug, "all">));

  const availableGenres = contextualGenres
    .map((g) => ({
      ...g,
      count: moduleScopedItems.filter((item) => item.genres.includes(g.id)).length,
    }))
    .filter((g) => g.count > 0);

  // 5. Countries & Years within module
  const countryMap = new Map<string, number>();
  const yearSet = new Set<number>();
  for (const item of moduleScopedItems) {
    countryMap.set(item.country, (countryMap.get(item.country) ?? 0) + 1);
    yearSet.add(item.year);
  }
  const availableCountries = Array.from(countryMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
  const availableYears = Array.from(yearSet).sort((a, b) => b - a);

  // 6. Apply all user filters cleanly
  let filtered = moduleScopedItems;

  if (query.providers.length > 0) {
    filtered = filtered.filter((i) => query.providers.includes(i.provider));
  }
  if (query.genres.length > 0) {
    filtered = filtered.filter((i) =>
      query.genres.every((g) => i.genres.includes(g))
    );
  }
  if (query.year) {
    filtered = filtered.filter((i) => i.year === query.year);
  }
  if (query.yearFrom) {
    filtered = filtered.filter((i) => i.year >= query.yearFrom!);
  }
  if (query.yearTo) {
    filtered = filtered.filter((i) => i.year <= query.yearTo!);
  }
  if (query.country) {
    filtered = filtered.filter((i) => i.country === query.country);
  }
  if (query.minImdb) {
    filtered = filtered.filter((i) => i.ratingImdb >= query.minImdb!);
  }
  if (query.minKp) {
    filtered = filtered.filter((i) => i.ratingKp >= query.minKp!);
  }
  if (query.quality) {
    filtered = filtered.filter((i) => i.quality === query.quality);
  }
  if (query.isFree) {
    filtered = filtered.filter((i) => i.isFree);
  }
  if (query.isUzbek) {
    filtered = filtered.filter((i) => i.isUzbek);
  }
  if (query.downloadable) {
    filtered = filtered.filter((i) => i.downloadable);
  }
  if (query.q && query.q.trim().length > 0) {
    const needle = query.q.trim().toLowerCase();
    filtered = filtered.filter(
      (i) =>
        i.title.toLowerCase().includes(needle) ||
        (i.originalTitle && i.originalTitle.toLowerCase().includes(needle)) ||
        i.description.toLowerCase().includes(needle) ||
        i.cast.some((c) => c.toLowerCase().includes(needle)) ||
        i.genreNames.some((g) => g.toLowerCase().includes(needle))
    );
  }

  // 7. Sorting
  const sort = query.sort ?? "popular";
  filtered = [...filtered].sort((a, b) => {
    if (sort === "rating_imdb") return b.ratingImdb - a.ratingImdb;
    if (sort === "rating_kp") return b.ratingKp - a.ratingKp;
    if (sort === "newest") return b.year - a.year || b.popularity - a.popularity;
    return b.popularity - a.popularity;
  });

  // 8. Pagination
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(48, Math.max(1, query.limit ?? 36));
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const startIdx = (page - 1) * limit;
  const pagedItems = filtered.slice(startIdx, startIdx + limit);

  const facets: FacetCounts = {
    byModule,
    byProvider,
    availableGenres,
    availableCountries,
    availableYears,
  };

  const queryMs = Number((performance.now() - started).toFixed(2));

  return {
    items: pagedItems,
    total,
    page,
    limit,
    totalPages,
    facets,
    meta: {
      module: moduleCfg.slug,
      moduleId: moduleCfg.moduleId,
      dataSource: tmdbActive ? "tmdb+local" : "local",
      tmdbConfigured: isTmdbConfigured(),
      strictModuleIsolation: true,
      excludedLeakedTypes,
      queryMs,
      apiUrl: requestUrl,
    },
  };
}

export async function getCatalogItemById(id: string): Promise<{
  item: CatalogItem | null;
  similar: CatalogItem[];
}> {
  const { items } = await getAllCatalogItems();
  const item = items.find((i) => i.id === id) ?? null;
  if (!item) return { item: null, similar: [] };

  // Similar items STRICTLY stay within the same module!
  const similar = items
    .filter((other) => other.id !== item.id && other.module === item.module)
    .sort((a, b) => {
      const aOverlap = a.genres.filter((g) => item.genres.includes(g)).length;
      const bOverlap = b.genres.filter((g) => item.genres.includes(g)).length;
      return bOverlap - aOverlap || b.ratingImdb - a.ratingImdb;
    })
    .slice(0, 6);

  return { item, similar };
}

export function getMetaConfig() {
  return {
    modules: MODULES,
    providers: PROVIDERS,
    genres: GENRES,
  };
}
