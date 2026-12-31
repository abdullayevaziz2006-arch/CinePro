"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Info, Play, Star } from "lucide-react";
import { CatalogItem } from "@/types/catalog";
import { getModuleConfig } from "@/data/catalog";

export function HeroCarousel({ items }: { items: CatalogItem[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [items.length]);

  if (items.length === 0) return null;
  const active = items[index] ?? items[0];
  const mod = getModuleConfig(active.module);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-zinc-800/80 bg-zinc-950">
      {/* Backdrop */}
      <div className="relative h-[420px] sm:h-[490px] w-full">
        <img
          src={active.backdropUrl}
          alt={active.title}
          className="h-full w-full object-cover transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090b] via-[#09090b]/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-transparent to-black/30" />

        {/* Content */}
        <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10 lg:p-14 max-w-2xl">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-yellow-400 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-black">
              {mod.labelUz}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-xs font-bold text-yellow-400 backdrop-blur">
              <Star className="h-3.5 w-3.5 fill-yellow-400" />
              IMDb {active.ratingImdb.toFixed(1)}
            </span>
            <span className="rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-xs font-semibold text-zinc-200 backdrop-blur">
              KP {active.ratingKp.toFixed(1)}
            </span>
            <span className="rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-xs font-semibold text-zinc-300 backdrop-blur">
              {active.year} • {active.quality}
            </span>
          </div>

          <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
            {active.title}
          </h1>

          {active.tagline && (
            <p className="mt-2 text-sm font-medium text-yellow-400/90">
              {active.tagline}
            </p>
          )}

          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
            {active.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={`/watch/${active.module}/${active.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 text-sm font-extrabold text-black shadow-lg shadow-yellow-400/20 transition hover:bg-yellow-300"
            >
              <Play className="h-4 w-4 fill-black" />
              Tomosha qilish
            </Link>
            <Link
              href={`/movies/${active.module}`}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/80 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:border-zinc-500 hover:bg-zinc-800"
            >
              <Info className="h-4 w-4" />
              Barcha {mod.labelUz.toLowerCase()}
            </Link>
          </div>
        </div>

        {/* Carousel Controls */}
        {items.length > 1 && (
          <div className="absolute bottom-6 right-6 flex items-center gap-2">
            <div className="mr-2 hidden sm:flex items-center gap-1.5">
              {items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === index
                      ? "w-7 bg-yellow-400"
                      : "w-2 bg-zinc-600 hover:bg-zinc-400"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                setIndex((prev) => (prev - 1 + items.length) % items.length)
              }
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur transition hover:bg-black"
              aria-label="Oldingi"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % items.length)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur transition hover:bg-black"
              aria-label="Keyingi"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
