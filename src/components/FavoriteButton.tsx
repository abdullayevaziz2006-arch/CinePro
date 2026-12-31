"use client";

import React, { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";
import { getFavorites, toggleFavorite } from "@/lib/storage";

export function FavoriteButton({ id }: { id: string }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(getFavorites().includes(id));
    const sync = () => setSaved(getFavorites().includes(id));
    window.addEventListener("cinepro-storage-updated", sync);
    return () => window.removeEventListener("cinepro-storage-updated", sync);
  }, [id]);

  return (
    <button
      type="button"
      onClick={() => {
        const next = toggleFavorite(id);
        setSaved(next.includes(id));
      }}
      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
        saved
          ? "border-yellow-400 bg-yellow-400 text-black"
          : "border-zinc-700 bg-zinc-900 text-zinc-100 hover:border-yellow-400/60"
      }`}
    >
      <Bookmark className={`h-4 w-4 ${saved ? "fill-black" : ""}`} />
      {saved ? "Saqlangan" : "Mening ro‘yxatimga"}
    </button>
  );
}
