"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Activity,
  Check,
  CheckCircle2,
  ChevronDown,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { MODULES, PROVIDERS, getModuleConfig } from "@/data/catalog";
import {
  CatalogApiResponse,
  ModuleSlug,
  ProviderSlug,
  SortOption,
  VideoQuality,
} from "@/types/catalog";
import { MovieCard } from "@/components/MovieCard";

interface CatalogBrowserProps {
  initialModule: ModuleSlug;
  initialData: CatalogApiResponse;
}

export function CatalogBrowser({
  initialModule,
  initialData,
}: CatalogBrowserProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [activeModule, setActiveModule] = useState<ModuleSlug>(initialModule);
  const [data, setData] = useState<CatalogApiResponse>(initialData);
  const [loading, setLoading] = useState(false);
  const [showDiagnostics, setShowDiagnostics] = useState(true);

  // Filter state initialized from URL searchParams
  const [providers, setProviders] = useState<ProviderSlug[]>(() => {
    const raw = searchParams.get("providers") || "";
    return raw.split(",").filter(Boolean) as ProviderSlug[];
  });
  const [genres, setGenres] = useState<string[]>(() => {
    const raw = searchParams.get("genres") || "";
    return raw.split(",").filter(Boolean);
  });
  const [year, setYear] = useState<string>(() => searchParams.get("year") || "");
  const [country, setCountry] = useState<string>(
    () => searchParams.get("country") || ""
  );
  const [minImdb, setMinImdb] = useState<string>(
    () => searchParams.get("imdb") || ""
  );
  const [minKp, setMinKp] = useState<string>(() => searchParams.get("kp") || "");
  const [quality, setQuality] = useState<string>(
    () => searchParams.get("quality") || ""
  );
  const [isFree, setIsFree] = useState<boolean>(
    () => searchParams.get("free") === "1"
  );
  const [isUzbek, setIsUzbek] = useState<boolean>(
    () => searchParams.get("uzbek") === "1"
  );
  const [downloadable, setDownloadable] = useState<boolean>(
    () => searchParams.get("downloadable") === "1"
  );
  const [q, setQ] = useState<string>(() => searchParams.get("q") || "");
  const [sort, setSort] = useState<SortOption>(
    () => (searchParams.get("sort") as SortOption) || "popular"
  );
  const [page, setPage] = useState<number>(() => {
    const p = Number(searchParams.get("page") || "1");
    return !Number.isNaN(p) && p > 0 ? p : 1;
  });

  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const firstRender = useRef(true);

  const fetchFiltered = useCallback(
    async (
      mod: ModuleSlug,
      state: {
        providers: ProviderSlug[];
        genres: string[];
        year: string;
        country: string;
        minImdb: string;
        minKp: string;
        quality: string;
        isFree: boolean;
        isUzbek: boolean;
        downloadable: boolean;
        q: string;
        sort: SortOption;
        page: number;
      }
    ) => {
      setLoading(true);
      const sp = new URLSearchParams();
      if (state.providers.length) sp.set("providers", state.providers.join(","));
      if (state.genres.length) sp.set("genres", state.genres.join(","));
      if (state.year) sp.set("year", state.year);
      if (state.country) sp.set("country", state.country);
      if (state.minImdb) sp.set("imdb", state.minImdb);
      if (state.minKp) sp.set("kp", state.minKp);
      if (state.quality) sp.set("quality", state.quality);
      if (state.isFree) sp.set("free", "1");
      if (state.isUzbek) sp.set("uzbek", "1");
      if (state.downloadable) sp.set("downloadable", "1");
      if (state.q.trim()) sp.set("q", state.q.trim());
      if (state.sort && state.sort !== "popular") sp.set("sort", state.sort);
      if (state.page > 1) sp.set("page", String(state.page));

      const qs = sp.toString();
      const targetPageUrl = qs ? `/movies/${mod}?${qs}` : `/movies/${mod}`;
      window.history.replaceState(null, "", targetPageUrl);

      const apiParams = new URLSearchParams(sp);
      apiParams.set("module", mod);

      try {
        const res = await fetch(`/api/catalog?${apiParams.toString()}`);
        if (res.ok) {
          const json = (await res.json()) as CatalogApiResponse;
          setData(json);
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Sync when URL query `q` changes externally from navbar search
  useEffect(() => {
    const urlQ = searchParams.get("q") || "";
    if (urlQ !== q) {
      setQ(urlQ);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      fetchFiltered(activeModule, {
        providers,
        genres,
        year,
        country,
        minImdb,
        minKp,
        quality,
        isFree,
        isUzbek,
        downloadable,
        q,
        sort,
        page,
      });
    }, 120);
    return () => clearTimeout(timer);
  }, [
    activeModule,
    providers,
    genres,
    year,
    country,
    minImdb,
    minKp,
    quality,
    isFree,
    isUzbek,
    downloadable,
    q,
    sort,
    page,
    fetchFiltered,
  ]);

  const handleModuleSwitch = (nextMod: ModuleSlug) => {
    setActiveModule(nextMod);
    // Clear genres that don't belong to the new module (prevents stale Konsert genre in Filmlar!)
    setGenres([]);
    setPage(1);
    setOpenDropdown(null);
  };

  const toggleProvider = (p: ProviderSlug) => {
    setProviders((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  };

  const toggleGenre = (g: string) => {
    setGenres((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
    );
  };

  const handleReset = () => {
    setProviders([]);
    setGenres([]);
    setYear("");
    setCountry("");
    setMinImdb("");
    setMinKp("");
    setQuality("");
    setIsFree(false);
    setIsUzbek(false);
    setDownloadable(false);
    setQ("");
    setSort("popular");
    setPage(1);
    setOpenDropdown(null);
    router.replace(`/movies/${activeModule}`);
  };

  const activeModuleCfg = getModuleConfig(activeModule);
  const activeFilterCount =
    providers.length +
    genres.length +
    (year ? 1 : 0) +
    (country ? 1 : 0) +
    (minImdb ? 1 : 0) +
    (minKp ? 1 : 0) +
    (quality ? 1 : 0) +
    (isFree ? 1 : 0) +
    (isUzbek ? 1 : 0) +
    (downloadable ? 1 : 0) +
    (q.trim() ? 1 : 0);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
            Filtr: <span className="text-yellow-400">{activeModuleCfg.labelUz}</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {activeModuleCfg.descriptionUz}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowDiagnostics((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              showDiagnostics
                ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                : "border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700"
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            API Diagnostika
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={activeFilterCount === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-300 transition hover:border-zinc-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Filtrlarni tiklash
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-yellow-400 px-1.5 py-0.2 text-[10px] font-black text-black">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Module Tabs (Cinerama-inspired yellow active pill + live counts!) */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {MODULES.map((m) => {
          const isActive = activeModule === m.slug;
          const count = data.facets.byModule[m.slug] ?? 0;
          return (
            <button
              key={m.slug}
              type="button"
              onClick={() => handleModuleSwitch(m.slug)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
                isActive
                  ? "bg-yellow-400 text-black shadow-lg shadow-yellow-400/20"
                  : "border border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
              }`}
            >
              <span>{m.labelUz}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] font-extrabold ${
                  isActive
                    ? "bg-black/15 text-black"
                    : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Filter Panel Box */}
      <div className="mt-4 rounded-2xl border border-zinc-800/90 bg-[#121216] p-4 sm:p-5">
        {/* Row 1: Providers + Quick inline search */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {PROVIDERS.map((p) => {
              const selected = providers.includes(p.slug);
              const count = data.facets.byProvider[p.slug] ?? 0;
              return (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => toggleProvider(p.slug)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    selected
                      ? "border-yellow-400 bg-yellow-400/15 text-yellow-300"
                      : count === 0
                      ? "border-zinc-800/60 bg-zinc-950/50 text-zinc-600 hover:border-zinc-700"
                      : "border-zinc-800 bg-zinc-900 text-zinc-200 hover:border-zinc-600"
                  }`}
                >
                  <span
                    className="font-black"
                    style={{ color: selected ? "#facc15" : p.color }}
                  >
                    {p.badge}
                  </span>
                  <span>{p.name}</span>
                  <span className="text-[10px] opacity-65">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={`${activeModuleCfg.labelUz} ichidan qidirish...`}
              className="h-9 w-full rounded-xl border border-zinc-800 bg-zinc-950 pl-8 pr-8 text-xs text-white placeholder-zinc-500 outline-none focus:border-yellow-400/60"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Row 2: Dropdown Filter Controls */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {/* Janrlar (Multi-select, contextual per module!) */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenDropdown((d) => (d === "genres" ? null : "genres"))
              }
              className={`flex h-10 w-full items-center justify-between rounded-xl border px-3 text-xs font-semibold transition ${
                genres.length > 0
                  ? "border-yellow-400/70 bg-yellow-400/10 text-yellow-300"
                  : "border-zinc-800 bg-zinc-900/90 text-zinc-200 hover:border-zinc-700"
              }`}
            >
              <span className="truncate">
                {genres.length > 0
                  ? `Janrlar (${genres.length})`
                  : "Janrlar"}
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 opacity-70" />
            </button>

            {openDropdown === "genres" && (
              <div className="absolute left-0 top-12 z-40 max-h-72 w-64 overflow-y-auto rounded-2xl border border-zinc-800 bg-[#16161c] p-2 shadow-2xl">
                <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Faqat «{activeModuleCfg.labelUz}» janrlari
                </p>
                {data.facets.availableGenres.map((g) => {
                  const checked = genres.includes(g.id);
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => toggleGenre(g.id)}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition ${
                        checked
                          ? "bg-yellow-400/15 font-bold text-yellow-300"
                          : "text-zinc-200 hover:bg-zinc-800"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border ${
                            checked
                              ? "border-yellow-400 bg-yellow-400 text-black"
                              : "border-zinc-600"
                          }`}
                        >
                          {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                        </span>
                        {g.nameUz}
                      </span>
                      <span className="text-[11px] text-zinc-500">{g.count}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Yil */}
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className={`h-10 rounded-xl border px-3 text-xs font-semibold outline-none transition ${
              year
                ? "border-yellow-400/70 bg-yellow-400/10 text-yellow-300"
                : "border-zinc-800 bg-zinc-900/90 text-zinc-200 hover:border-zinc-700"
            }`}
          >
            <option value="" className="bg-zinc-900 text-zinc-200">
              Yil (Barchasi)
            </option>
            {data.facets.availableYears.map((y) => (
              <option key={y} value={y} className="bg-zinc-900 text-zinc-200">
                {y}
              </option>
            ))}
          </select>

          {/* Mamlakatlar */}
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className={`h-10 rounded-xl border px-3 text-xs font-semibold outline-none transition ${
              country
                ? "border-yellow-400/70 bg-yellow-400/10 text-yellow-300"
                : "border-zinc-800 bg-zinc-900/90 text-zinc-200 hover:border-zinc-700"
            }`}
          >
            <option value="" className="bg-zinc-900 text-zinc-200">
              Mamlakatlar
            </option>
            {data.facets.availableCountries.map((c) => (
              <option
                key={c.name}
                value={c.name}
                className="bg-zinc-900 text-zinc-200"
              >
                {c.name} ({c.count})
              </option>
            ))}
          </select>

          {/* Rating IMDb */}
          <select
            value={minImdb}
            onChange={(e) => setMinImdb(e.target.value)}
            className={`h-10 rounded-xl border px-3 text-xs font-semibold outline-none transition ${
              minImdb
                ? "border-yellow-400/70 bg-yellow-400/10 text-yellow-300"
                : "border-zinc-800 bg-zinc-900/90 text-zinc-200 hover:border-zinc-700"
            }`}
          >
            <option value="" className="bg-zinc-900 text-zinc-200">
              Rating IMDb
            </option>
            <option value="9" className="bg-zinc-900 text-zinc-200">
              IMDb 9.0+
            </option>
            <option value="8.5" className="bg-zinc-900 text-zinc-200">
              IMDb 8.5+
            </option>
            <option value="8" className="bg-zinc-900 text-zinc-200">
              IMDb 8.0+
            </option>
            <option value="7.5" className="bg-zinc-900 text-zinc-200">
              IMDb 7.5+
            </option>
            <option value="7" className="bg-zinc-900 text-zinc-200">
              IMDb 7.0+
            </option>
          </select>

          {/* Rating Kinopoisk */}
          <select
            value={minKp}
            onChange={(e) => setMinKp(e.target.value)}
            className={`h-10 rounded-xl border px-3 text-xs font-semibold outline-none transition ${
              minKp
                ? "border-yellow-400/70 bg-yellow-400/10 text-yellow-300"
                : "border-zinc-800 bg-zinc-900/90 text-zinc-200 hover:border-zinc-700"
            }`}
          >
            <option value="" className="bg-zinc-900 text-zinc-200">
              Rating Kinopoisk
            </option>
            <option value="8.5" className="bg-zinc-900 text-zinc-200">
              KP 8.5+
            </option>
            <option value="8" className="bg-zinc-900 text-zinc-200">
              KP 8.0+
            </option>
            <option value="7.5" className="bg-zinc-900 text-zinc-200">
              KP 7.5+
            </option>
            <option value="7" className="bg-zinc-900 text-zinc-200">
              KP 7.0+
            </option>
          </select>

          {/* Sifat */}
          <select
            value={quality}
            onChange={(e) => setQuality(e.target.value as VideoQuality | "")}
            className={`h-10 rounded-xl border px-3 text-xs font-semibold outline-none transition ${
              quality
                ? "border-yellow-400/70 bg-yellow-400/10 text-yellow-300"
                : "border-zinc-800 bg-zinc-900/90 text-zinc-200 hover:border-zinc-700"
            }`}
          >
            <option value="" className="bg-zinc-900 text-zinc-200">
              Sifat (Barchasi)
            </option>
            <option value="4K UHD" className="bg-zinc-900 text-zinc-200">
              4K UHD
            </option>
            <option value="Full HD" className="bg-zinc-900 text-zinc-200">
              Full HD (1080p)
            </option>
            <option value="HD" className="bg-zinc-900 text-zinc-200">
              HD (720p)
            </option>
          </select>
        </div>

        {/* Row 3: Checkboxes + Sort */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800/70 pt-3.5">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-300 select-none">
              <input
                type="checkbox"
                checked={isFree}
                onChange={(e) => setIsFree(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 accent-yellow-400"
              />
              Bepul
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-300 select-none">
              <input
                type="checkbox"
                checked={isUzbek}
                onChange={(e) => setIsUzbek(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 accent-yellow-400"
              />
              O‘zbekcha
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-300 select-none">
              <input
                type="checkbox"
                checked={downloadable}
                onChange={(e) => setDownloadable(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 accent-yellow-400"
              />
              Yuklab olishingiz mumkin
            </label>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">Saralash:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="h-8 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 text-xs font-semibold text-zinc-200 outline-none focus:border-yellow-400/60"
            >
              <option value="popular">Ommabopligi</option>
              <option value="rating_imdb">IMDb reytingi</option>
              <option value="rating_kp">Kinopoisk reytingi</option>
              <option value="newest">Eng yangilari</option>
            </select>
          </div>
        </div>
      </div>

      {/* Live API & Strict Module Isolation Diagnostics Panel */}
      {showDiagnostics && (
        <div className="mt-4 rounded-2xl border border-emerald-500/25 bg-emerald-950/20 p-3.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Qat’iy Modul Izolyatsiyasi faol (Strict Backend Filter)</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-zinc-400">
              <span className="rounded bg-zinc-900 px-2 py-0.5 text-zinc-200">
                GET {data.meta.apiUrl}
              </span>
              <span className="rounded bg-zinc-900 px-2 py-0.5 text-emerald-300">
                module_id={data.meta.moduleId}
              </span>
              <span className="rounded bg-zinc-900 px-2 py-0.5 text-yellow-300">
                {data.meta.queryMs} ms
              </span>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-zinc-300">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              {activeModule === "all" ? (
                <span>
                  <strong>Hammasi</strong> bo‘limida barcha modullar birga ko‘rsatilmoqda ({data.total} ta natija).
                  <strong className="text-yellow-300"> Filmlar</strong> tugmasini bosing — konsert va Uz Video darhol yo‘qoladi.
                </span>
              ) : (
                <span>
                  <strong>{activeModuleCfg.labelUz}</strong> (module_id={data.meta.moduleId}) faqat{" "}
                  <code className="rounded bg-zinc-900 px-1 text-emerald-300">
                    {activeModuleCfg.allowedContentTypes.join(", ")}
                  </code>{" "}
                  kontentini qaytardi. Bloklangan boshqa turlar:{" "}
                  <code className="rounded bg-zinc-900 px-1 text-zinc-400">
                    {data.meta.excludedLeakedTypes.join(", ")}
                  </code>{" "}
                  (0 ta begona kontent aralashdi).
                </span>
              )}
            </div>
            <Link
              href="/audit"
              className="inline-flex items-center gap-1 font-semibold text-yellow-400 hover:underline"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Cinerama bilan taqqoslash →
            </Link>
          </div>
        </div>
      )}

      {/* Results Header */}
      <div className="mt-5 flex items-center justify-between">
        <p className="text-sm text-zinc-400">
          Topildi:{" "}
          <span className="font-bold text-white">{data.total}</span> ta natija
          {loading && (
            <span className="ml-2 text-xs text-yellow-400">Yangilanmoqda...</span>
          )}
        </p>
      </div>

      {/* Results Grid */}
      {data.items.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-zinc-800/80 bg-[#121216] px-6 py-16 text-center">
          <SlidersHorizontal className="h-10 w-10 text-zinc-600" />
          <h3 className="mt-4 text-lg font-bold text-white">
            Tanlangan filtrlar bo‘yicha natija topilmadi
          </h3>
          <p className="mt-1 max-w-md text-sm text-zinc-400">
            Filtr shartlarini yumshatib ko‘ring yoki filtrlarni tiklang.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-2.5 text-sm font-bold text-black transition hover:bg-yellow-300"
          >
            <RotateCcw className="h-4 w-4" />
            Filtrlarni tiklash
          </button>
        </div>
      ) : (
        <div
          className={`mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 transition-opacity ${
            loading ? "opacity-60" : "opacity-100"
          }`}
        >
          {data.items.map((item) => (
            <MovieCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {data.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-200 transition hover:border-zinc-700 disabled:opacity-40"
          >
            Oldingi
          </button>
          {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setPage(p);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`h-9 min-w-9 rounded-xl px-3 text-xs font-extrabold transition ${
                p === page
                  ? "bg-yellow-400 text-black"
                  : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            disabled={page >= data.totalPages}
            onClick={() => {
              setPage((p) => Math.min(data.totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-200 transition hover:border-zinc-700 disabled:opacity-40"
          >
            Keyingi
          </button>
        </div>
      )}
    </div>
  );
}
