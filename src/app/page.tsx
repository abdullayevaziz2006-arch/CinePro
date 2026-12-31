import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { MODULES } from "@/data/catalog";
import { getAllCatalogItems } from "@/lib/filter-engine";
import { HeroCarousel } from "@/components/HeroCarousel";
import { MovieCard } from "@/components/MovieCard";
import { ContinueWatchingStrip } from "@/components/ContinueWatchingStrip";
import { ModuleSlug } from "@/types/catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { items } = await getAllCatalogItems();
  const featured = items.filter((i) => i.featured).slice(0, 5);
  const heroItems = featured.length > 0 ? featured : items.slice(0, 4);

  const shelves: Array<{
    module: Exclude<ModuleSlug, "all">;
    title: string;
    subtitle: string;
  }> = [
    {
      module: "movies",
      title: "Trenddagi Filmlar",
      subtitle: "Faqat badiiy filmlar — konsertlar va Uz Video aralashmaydi",
    },
    {
      module: "series",
      title: "Mashhur Seriallar",
      subtitle: "Jahon va o‘zbek ko‘p qismli seriallari",
    },
    {
      module: "concerts",
      title: "O‘zbek Konsertlari (Alohida modul)",
      subtitle: "RizaNova konsert dasturlari — Filmlardan qat’iy ajratilgan",
    },
    {
      module: "cartoons",
      title: "Multfilmlar",
      subtitle: "Bolalar va oilaviy 4K animatsiyalar",
    },
    {
      module: "uz-video",
      title: "Uz Video & Yumor Shoulari",
      subtitle: "KVN, podkast va mahalliy ko‘ngilochar dasturlar",
    },
    {
      module: "anime",
      title: "Anime Kolleksiyasi",
      subtitle: "Eng yuqori reytingli yapon animelari",
    },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
      {/* Hero Banner */}
      <HeroCarousel items={heroItems} />

      {/* Quick Category Navigation Bar */}
      <section className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800/80 bg-[#121216] p-4">
        <div className="flex flex-wrap items-center gap-2">
          {MODULES.map((m) => (
            <Link
              key={m.slug}
              href={`/movies/${m.slug}`}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                m.slug === "all"
                  ? "bg-yellow-400 text-black"
                  : "border border-zinc-800 bg-zinc-900 text-zinc-200 hover:border-yellow-400/50 hover:text-yellow-300"
              }`}
            >
              {m.labelUz}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/movies/movies"
            className="inline-flex items-center gap-1.5 rounded-xl border border-yellow-400/30 bg-yellow-400/10 px-3.5 py-1.5 text-xs font-bold text-yellow-300 transition hover:bg-yellow-400/20"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filtrni sinab ko‘rish
          </Link>
          <Link
            href="/audit"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/20"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Cinerama Audit
          </Link>
        </div>
      </section>

      {/* Continue Watching */}
      <ContinueWatchingStrip />

      {/* Curated Module Shelves */}
      <div className="mt-10 space-y-12">
        {shelves.map((shelf) => {
          const shelfItems = items
            .filter((i) => i.module === shelf.module)
            .slice(0, 6);
          if (shelfItems.length === 0) return null;

          return (
            <section key={shelf.module}>
              <div className="mb-4 flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl font-black tracking-tight text-white sm:text-2xl">
                    {shelf.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {shelf.subtitle}
                  </p>
                </div>
                <Link
                  href={`/movies/${shelf.module}`}
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-yellow-400 transition hover:text-yellow-300"
                >
                  Barchasi
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {shelfItems.map((item) => (
                  <MovieCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
