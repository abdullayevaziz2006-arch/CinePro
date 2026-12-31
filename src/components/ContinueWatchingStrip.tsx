"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Play } from "lucide-react";
import { WatchHistoryEntry, getWatchHistory } from "@/lib/storage";

export function ContinueWatchingStrip() {
  const [history, setHistory] = useState<WatchHistoryEntry[]>([]);

  useEffect(() => {
    setHistory(getWatchHistory());
    const sync = () => setHistory(getWatchHistory());
    window.addEventListener("cinepro-storage-updated", sync);
    return () => window.removeEventListener("cinepro-storage-updated", sync);
  }, []);

  if (history.length === 0) return null;

  return (
    <section className="mt-10">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-white sm:text-xl">
          <Clock className="h-5 w-5 text-yellow-400" />
          Ko‘rishni davom ettirish
        </h2>
        <Link
          href="/my"
          className="text-xs font-semibold text-zinc-400 transition hover:text-yellow-400"
        >
          Barchasi →
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {history.slice(0, 4).map((entry) => {
          const pct =
            entry.duration > 0
              ? Math.min(100, Math.round((entry.currentTime / entry.duration) * 100))
              : 0;
          return (
            <Link
              key={entry.id}
              href={`/watch/${entry.module}/${entry.id}`}
              className="group flex items-center gap-3 rounded-2xl border border-zinc-800 bg-[#121216] p-3 transition hover:border-yellow-400/50"
            >
              <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                <img
                  src={entry.posterUrl}
                  alt={entry.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                  <Play className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-white group-hover:text-yellow-400">
                  {entry.title}
                </p>
                <p className="mt-0.5 text-xs text-zinc-400">
                  {pct}% ko‘rilgan
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-yellow-400"
                    style={{ width: `${Math.max(4, pct)}%` }}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
