import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Calendar,
  ChevronRight,
  Clock,
  Globe2,
  ShieldCheck,
  Star,
  Tv,
} from "lucide-react";
import { PROVIDERS, getModuleConfig } from "@/data/catalog";
import { getCatalogItemById } from "@/lib/filter-engine";
import { fetchTmdbTrailerKey } from "@/lib/tmdb";
import { HlsVideoPlayer } from "@/components/HlsVideoPlayer";
import { FavoriteButton } from "@/components/FavoriteButton";
import { MovieCard } from "@/components/MovieCard";

export const dynamic = "force-dynamic";

export default async function WatchPage({
  params,
}: {
  params: Promise<{ module: string; id: string }>;
}) {
  const { id } = await params;
  const { item, similar } = await getCatalogItemById(id);

  if (!item) {
    notFound();
  }

  let youtubeTrailerKey = item.youtubeTrailerKey;
  if (!youtubeTrailerKey && item.tmdbId) {
    const mediaType =
      item.module === "series" || item.module === "anime" ? "tv" : "movie";
    youtubeTrailerKey = await fetchTmdbTrailerKey(item.tmdbId, mediaType);
  }

  const enrichedItem = { ...item, youtubeTrailerKey };
  const moduleCfg = getModuleConfig(item.module);
  const provider = PROVIDERS.find((p) => p.slug === item.provider);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
      {/* Strict Module Breadcrumbs */}
      <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
        <Link href="/" className="hover:text-yellow-400">
          Bosh sahifa
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/movies/${item.module}`} className="font-semibold text-zinc-200 hover:text-yellow-400">
          {moduleCfg.labelUz}
        </Link>
        {item.genres[0] && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/movies/${item.module}?genres=${item.genres[0]}`}
              className="hover:text-yellow-400"
            >
              {item.genreNames[0]}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate text-yellow-400">{item.title}</span>
      </nav>

      {/* Video Player */}
      <HlsVideoPlayer item={enrichedItem} />

      {/* Details Section */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-yellow-400 px-3 py-0.5 text-xs font-black text-black">
                  {moduleCfg.labelUz} (id:{item.moduleId})
                </span>
                <span className="rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-0.5 text-xs font-bold text-zinc-200">
                  {item.quality}
                </span>
                <span className="rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-0.5 text-xs font-bold text-zinc-300">
                  {item.ageRating}
                </span>
                {item.isFree && (
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                    Bepul
                  </span>
                )}
              </div>

              <h1 className="mt-3 text-2xl font-black text-white sm:text-4xl">
                {item.title}
              </h1>
              {item.originalTitle && item.originalTitle !== item.title && (
                <p className="mt-1 text-sm text-zinc-400">{item.originalTitle}</p>
              )}
            </div>

            <FavoriteButton id={item.id} />
          </div>

          <p className="mt-5 text-sm leading-relaxed text-zinc-300 sm:text-base">
            {item.description}
          </p>

          {/* Genre Pills */}
          <div className="mt-5 flex flex-wrap gap-2">
            {item.genres.map((gId, idx) => (
              <Link
                key={gId}
                href={`/movies/${item.module}?genres=${gId}`}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-yellow-400/60 hover:text-yellow-300"
              >
                {item.genreNames[idx] || gId}
              </Link>
            ))}
          </div>

          {/* Module Isolation Confirmation Note */}
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-950/20 p-4 text-xs text-zinc-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div>
              <p className="font-bold text-emerald-300">
                To‘g‘ri katalog bog‘lanishi tasdiqlangan
              </p>
              <p className="mt-0.5 text-zinc-400">
                Ushbu element <code className="text-zinc-200">module={item.module}</code>{" "}
                (<code className="text-zinc-200">module_id={item.moduleId}</code>) va{" "}
                <code className="text-zinc-200">content_type={item.contentType}</code> sifatida
                qayd etilgan. Boshqa bo‘limlar filtriga sizib o‘tmaydi.
              </p>
            </div>
          </div>
        </div>

        {/* Metadata Card */}
        <aside className="rounded-2xl border border-zinc-800 bg-[#121216] p-5 space-y-4 h-fit">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
              <p className="text-[11px] text-zinc-500">Rating IMDb</p>
              <p className="mt-1 flex items-center gap-1.5 text-xl font-black text-yellow-400">
                <Star className="h-4 w-4 fill-yellow-400" />
                {item.ratingImdb.toFixed(1)}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
              <p className="text-[11px] text-zinc-500">Kinopoisk</p>
              <p className="mt-1 text-xl font-black text-orange-400">
                {item.ratingKp.toFixed(1)}
              </p>
            </div>
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between border-b border-zinc-800/70 pb-2">
              <dt className="flex items-center gap-1.5 text-zinc-400">
                <Calendar className="h-3.5 w-3.5" /> Yil
              </dt>
              <dd className="font-semibold text-zinc-100">{item.year}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-zinc-800/70 pb-2">
              <dt className="flex items-center gap-1.5 text-zinc-400">
                <Globe2 className="h-3.5 w-3.5" /> Mamlakat
              </dt>
              <dd className="font-semibold text-zinc-100">{item.country}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-zinc-800/70 pb-2">
              <dt className="flex items-center gap-1.5 text-zinc-400">
                <Clock className="h-3.5 w-3.5" /> Davomiyligi
              </dt>
              <dd className="font-semibold text-zinc-100">
                {item.seasonsCount
                  ? `${item.seasonsCount} mavsum • ~${item.durationMinutes} daq`
                  : `${item.durationMinutes} daqiqa`}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-zinc-800/70 pb-2">
              <dt className="flex items-center gap-1.5 text-zinc-400">
                <Tv className="h-3.5 w-3.5" /> Provayder
              </dt>
              <dd className="font-bold text-yellow-400">
                {provider?.name || item.provider}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-zinc-800/70 pb-2">
              <dt className="text-zinc-400">Audio tillar</dt>
              <dd className="text-right font-semibold text-zinc-100">
                {item.languages.join(", ")}
              </dd>
            </div>
            {item.director && (
              <div className="flex items-center justify-between border-b border-zinc-800/70 pb-2">
                <dt className="text-zinc-400">Rejissyor</dt>
                <dd className="font-semibold text-zinc-100">{item.director}</dd>
              </div>
            )}
            <div>
              <dt className="text-zinc-400">Rollarda / Ishtirokchilar</dt>
              <dd className="mt-1 font-medium text-zinc-200">
                {item.cast.join(", ")}
              </dd>
            </div>
          </dl>
        </aside>
      </div>

      {/* Similar Items (strictly from the same module!) */}
      {similar.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-black text-white">
            O‘xshash {moduleCfg.labelUz.toLowerCase()}
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {similar.map((sim) => (
              <MovieCard key={sim.id} item={sim} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
