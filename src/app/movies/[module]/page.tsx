import React, { Suspense } from "react";
import { queryCatalog } from "@/lib/filter-engine";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import {
  ModuleSlug,
  ProviderSlug,
  SortOption,
  VideoQuality,
} from "@/types/catalog";

export const dynamic = "force-dynamic";

const VALID_MODULES: ModuleSlug[] = [
  "all",
  "movies",
  "series",
  "cartoons",
  "uz-video",
  "anime",
  "concerts",
];

export default async function FilterModulePage({
  params,
  searchParams,
}: {
  params: Promise<{ module: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { module: rawModule } = await params;
  const sp = await searchParams;

  const moduleSlug: ModuleSlug = VALID_MODULES.includes(rawModule as ModuleSlug)
    ? (rawModule as ModuleSlug)
    : "all";

  const getStr = (key: string) => {
    const val = sp[key];
    return Array.isArray(val) ? val[0] : val;
  };

  const providers = (getStr("providers") || "")
    .split(",")
    .filter(Boolean) as ProviderSlug[];
  const genres = (getStr("genres") || "").split(",").filter(Boolean);
  const year = getStr("year") ? Number(getStr("year")) : undefined;
  const country = getStr("country") || undefined;
  const minImdb = getStr("imdb") ? Number(getStr("imdb")) : undefined;
  const minKp = getStr("kp") ? Number(getStr("kp")) : undefined;
  const quality = (getStr("quality") || undefined) as VideoQuality | undefined;
  const isFree = getStr("free") === "1";
  const isUzbek = getStr("uzbek") === "1";
  const downloadable = getStr("downloadable") === "1";
  const q = getStr("q") || undefined;
  const sort = (getStr("sort") as SortOption) || "popular";

  const initialData = await queryCatalog(
    {
      module: moduleSlug,
      providers,
      genres,
      year: year && !Number.isNaN(year) ? year : undefined,
      country,
      minImdb: minImdb && !Number.isNaN(minImdb) ? minImdb : undefined,
      minKp: minKp && !Number.isNaN(minKp) ? minKp : undefined,
      quality,
      isFree,
      isUzbek,
      downloadable,
      q,
      sort,
    },
    `/api/catalog?module=${moduleSlug}`
  );

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-4 py-12 text-sm text-zinc-400">
          Katalog yuklanmoqda...
        </div>
      }
    >
      <CatalogBrowser initialModule={moduleSlug} initialData={initialData} />
    </Suspense>
  );
}
