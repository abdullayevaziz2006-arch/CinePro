"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Clock, Film } from "lucide-react";
import { CatalogItem } from "@/types/catalog";
import {
  WatchHistoryEntry,
  getFavorites,
  getWatchHistory,
} from "@/lib/storage";
import { MovieCard } from "@/components/MovieCard";

export function MyLibraryClient({ allItems }: { allItems: CatalogItem[] }) {
  const [favIds, setFavIds] = useState<string[]>([]);
  const [history, setHistory] = useState<WatchHistoryEntry[]>([]);

  useEffect(() => {
    const load = () => {
      setFavIds(getFavorites());
      setHistory(getWatchHistory());
    };
    load();
    window.addEventListener("cinepro-storage-updated", load);
    return () => window.removeEventListener("cinepro-storage-updated", load);
  }, []);

  const favItems = allItems.filter((i) => favIds.includes(i.id));

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 space-y-12">
      <div>
        <h1 className="text-3xl font-black text-white">Mening ro‘yxatim</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Saqlangan kontentlar va ko‘rish tarixi brauzeringizda xavfsiz saqlanadi.
        </p>
      </div>

      {/* Saved Items */}
      <section>
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
          <Bookmark className="h-5 w-5 text-yellow-400" />
          Saqlanganlar ({favItems.length})
        </h2>
        {favItems.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-[#121216] p-10 text-center">
            <Film className="mx-auto h-10 w-10 text-zinc-600" />
            <p className="mt-3 text-sm text-zinc-400">
              Hali hech narsa saqlanmagan. Kartochkadagi saqlash belgisini bosing.
            </p>
            <Link
              href="/movies/movies"
              className="mt-4 inline-flex rounded-xl bg-yellow-400 px-5 py-2.5 text-xs font-extrabold text-black"
            >
              Filmlarni ko‘rish
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {favItems.map((item) => (
              <MovieCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* Watch History */}
      <section>
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
          <Clock className="h-5 w-5 text-yellow-400" />
          Ko‘rish tarixi ({history.length})
        </h2>
        {history.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-[#121216] p-8 text-center text-sm text-zinc-400">
            Hali birorta video tomosha qilinmagan. Istalgan filmni ochib HLS pleyerni sinab ko‘ring.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {history.map((entry) => {
              const pct =
                entry.duration > 0
                  ? Math.min(100, Math.round((entry.currentTime / entry.duration) * 100))
                  : 0;
              return (
                <Link
                  key={entry.id}
                  href={`/watch/${entry.module}/${entry.id}`}
                  className="flex items-center gap-4 rounded-2xl border border-zinc-800 bg-[#121216] p-3 transition hover:border-yellow-400/50"
                >
                  <img
                    src={entry.posterUrl}
                    alt={entry.title}
                    className="h-20 w-14 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-white">
                      {entry.title}
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">{pct}% ko‘rilgan</p>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-yellow-400"
                        style={{ width: `${Math.max(5, pct)}%` }}
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
