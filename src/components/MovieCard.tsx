"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Play, Star } from "lucide-react";
import { CatalogItem } from "@/types/catalog";
import { PROVIDERS, getModuleConfig } from "@/data/catalog";
import { getFavorites, toggleFavorite } from "@/lib/storage";

export function MovieCard({ item }: { item: CatalogItem }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(getFavorites().includes(item.id));
    const sync = () => setSaved(getFavorites().includes(item.id));
    window.addEventListener("cinepro-storage-updated", sync);
    return () => window.removeEventListener("cinepro-storage-updated", sync);
  }, [item.id]);

  const provider = PROVIDERS.find((p) => p.slug === item.provider);
  const moduleCfg = getModuleConfig(item.module);

  const handleToggleFav = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = toggleFavorite(item.id);
    setSaved(next.includes(item.id));
  };

  return (
    <Link
      href={`/watch/${item.module}/${item.id}`}
      className="group relative flex flex-col focus:outline-none"
    >
      {/* Poster Container */}
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-900 shadow-lg transition duration-300 group-hover:-translate-y-1 group-hover:border-yellow-400/60 group-hover:shadow-yellow-400/10">
        <img
          src={item.posterUrl}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        {/* Subtle gradient overlay on hover */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/30 opacity-80 transition group-hover:opacity-95" />

        {/* Top Left Badges */}
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {item.isUzbek && (
            <span className="rounded-md bg-sky-500/95 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white shadow">
              O‘zbekcha
            </span>
          )}
          {item.isFree && (
            <span className="rounded-md bg-emerald-500/90 px-2 py-0.5 text-[10px] font-bold text-black shadow">
              Bepul
            </span>
          )}
        </div>

        {/* Top Right Provider Badge */}
        {provider && (
          <span
            title={provider.name}
            className="absolute right-2.5 top-2.5 flex h-7 min-w-7 items-center justify-center rounded-lg border border-white/15 bg-black/75 px-1.5 text-[11px] font-black tracking-tight text-white backdrop-blur-md"
            style={{ color: provider.color }}
          >
            {provider.badge}
          </span>
        )}

        {/* Center Play Hover Pill */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition duration-200 group-hover:opacity-100">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-yellow-400 text-black shadow-xl shadow-yellow-400/30 transition group-hover:scale-110">
            <Play className="ml-0.5 h-5 w-5 fill-black" />
          </span>
        </div>

        {/* Save Button */}
        <button
          type="button"
          onClick={handleToggleFav}
          aria-label="Saqlash"
          className={`absolute bottom-10 right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-lg border backdrop-blur-md transition ${
            saved
              ? "border-yellow-400 bg-yellow-400 text-black opacity-100"
              : "border-white/15 bg-black/60 text-zinc-200 opacity-0 group-hover:opacity-100 hover:bg-black/90"
          }`}
        >
          <Bookmark className={`h-4 w-4 ${saved ? "fill-black" : ""}`} />
        </button>

        {/* Bottom Metadata Overlay */}
        <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-bold text-yellow-400 backdrop-blur-md">
              <Star className="h-3 w-3 fill-yellow-400" />
              {item.ratingImdb.toFixed(1)}
            </span>
            <span className="rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-300 backdrop-blur-md">
              {item.quality}
            </span>
          </div>
          <span className="rounded-md bg-zinc-900/90 px-1.5 py-0.5 text-[10px] font-bold text-zinc-300">
            {item.ageRating}
          </span>
        </div>
      </div>

      {/* Text Info */}
      <div className="mt-2.5 px-0.5">
        <h3 className="line-clamp-1 text-sm font-semibold text-zinc-100 transition group-hover:text-yellow-400">
          {item.title}
        </h3>
        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-zinc-400">
          <span className="truncate">
            {item.year} • {item.genreNames[0] || moduleCfg.labelUz}
          </span>
          <span
            className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
              item.module === "concerts" || item.module === "uz-video"
                ? "bg-purple-500/15 text-purple-300"
                : "bg-zinc-800 text-zinc-400"
            }`}
          >
            {moduleCfg.labelUz}
          </span>
        </div>
      </div>
    </Link>
  );
}
