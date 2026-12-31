"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bookmark,
  ChevronDown,
  Film,
  LayoutGrid,
  LogIn,
  LogOut,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  UserPlus,
  X,
} from "lucide-react";
import { MODULES } from "@/data/catalog";
import { SafeViewerUser } from "@/lib/studio-store";

export function Navbar({
  tmdbConfigured,
  initialViewer,
}: {
  tmdbConfigured: boolean;
  initialViewer: SafeViewerUser | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [viewer, setViewer] = useState<SafeViewerUser | null>(initialViewer);

  useEffect(() => {
    setViewer(initialViewer);
  }, [initialViewer]);

  useEffect(() => {
    const refresh = async () => {
      try {
        const res = await fetch("/api/auth/login");
        if (res.ok) {
          const j = await res.json();
          setViewer(j.viewer || null);
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener("cinepro-viewer-changed", refresh);
    return () => window.removeEventListener("cinepro-viewer-changed", refresh);
  }, []);

  const isFilterPage = pathname.startsWith("/movies");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = search.trim();
    if (trimmed) {
      router.push(`/movies/all?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/movies/all");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/login", { method: "DELETE" });
    setViewer(null);
    setProfileOpen(false);
    window.dispatchEvent(new Event("cinepro-viewer-changed"));
    router.refresh();
  };

  const initials = viewer
    ? viewer.fullName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join("") || "U"
    : "";

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:px-6">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-lg font-black tracking-wider text-white transition hover:opacity-90"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-yellow-400 text-black shadow-lg shadow-yellow-400/20">
            <Film className="h-5 w-5" strokeWidth={2.5} />
          </span>
          <span className="hidden sm:inline">
            CINE<span className="text-yellow-400">PRO</span>
          </span>
        </Link>

        {/* Catalog Quick Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/90 text-zinc-300 transition hover:border-zinc-700 hover:text-white"
            aria-label="Katalog bo'limlari"
            title="Katalog bo'limlari"
          >
            {menuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <LayoutGrid className="h-4 w-4" />
            )}
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute left-0 top-12 z-50 w-72 rounded-2xl border border-zinc-800 bg-[#121216] p-2 shadow-2xl shadow-black/70">
                <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Bo‘limlar (Qat’iy ajratilgan)
                </p>
                {MODULES.map((m) => (
                  <Link
                    key={m.slug}
                    href={`/movies/${m.slug}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-zinc-200 transition hover:bg-zinc-800/80 hover:text-yellow-400"
                  >
                    <span className="font-medium">{m.labelUz}</span>
                    <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                      id:{m.moduleId}
                    </span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearch} className="relative flex-1 max-w-2xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Film, serial, aktyor yoki konsert qidirish..."
            className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-900/90 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-yellow-400/70 focus:bg-zinc-900"
          />
        </form>

        {/* Filter Icon Button */}
        <Link
          href="/movies/all"
          title="Kengaytirilgan filtr"
          className={`flex h-10 items-center gap-2 rounded-xl border px-3 text-sm font-medium transition ${
            isFilterPage
              ? "border-yellow-400 bg-yellow-400/15 text-yellow-400"
              : "border-zinc-800 bg-zinc-900/90 text-zinc-300 hover:border-zinc-700 hover:text-white"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden md:inline">Filtr</span>
        </Link>

        {/* Consumer Nav Actions (NO Admin link exposed to public viewers!) */}
        <nav className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/my"
            className={`flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-medium transition ${
              pathname === "/my"
                ? "bg-zinc-800 text-yellow-400"
                : "text-zinc-300 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <Bookmark className="h-4 w-4" />
            <span className="hidden lg:inline">Mening</span>
          </Link>

          <Link
            href="/audit"
            className={`hidden md:flex h-10 items-center gap-1.5 rounded-xl border px-3 text-sm font-medium transition ${
              pathname === "/audit"
                ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
                : "border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-300"
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            <span className="hidden lg:inline">Audit</span>
          </Link>

          <span
            title={
              tmdbConfigured
                ? "TMDB API ulangan (Jonli katalog)"
                : "Demo katalog + TMDB ulanishga tayyor"
            }
            className={`hidden 2xl:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
              tmdbConfigured
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-yellow-400/30 bg-yellow-400/10 text-yellow-300"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                tmdbConfigured ? "bg-emerald-400" : "bg-yellow-400"
              }`}
            />
            {tmdbConfigured ? "TMDB Live" : "Demo"}
          </span>

          {/* Viewer Account: Profile Avatar OR Login / Sign Up */}
          {viewer ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/90 p-1 pr-2.5 transition hover:border-yellow-400/60"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-400 text-xs font-black text-black">
                  {initials}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
              </button>

              {profileOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setProfileOpen(false)}
                  />
                  <div className="absolute right-0 top-12 z-50 w-64 rounded-2xl border border-zinc-800 bg-[#121216] p-3 shadow-2xl shadow-black/70">
                    <div className="border-b border-zinc-800 pb-3">
                      <p className="truncate text-sm font-bold text-white">
                        {viewer.fullName}
                      </p>
                      <p className="truncate text-xs text-zinc-400">
                        {viewer.email}
                      </p>
                      <span className="mt-2 inline-block rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        {viewer.plan === "premium" ? "Premium Obuna" : "Bepul Hisob"}
                      </span>
                    </div>

                    <div className="mt-2 space-y-1">
                      <Link
                        href="/my"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                      >
                        <Bookmark className="h-3.5 w-3.5 text-yellow-400" />
                        Mening ro‘yxatim
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-400 hover:bg-red-950/40"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Hisobdan chiqish
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                href="/login"
                className="flex h-10 items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-xs font-bold text-zinc-200 transition hover:border-zinc-700 hover:text-white"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Kirish</span>
              </Link>
              <Link
                href="/signup"
                className="hidden sm:flex h-10 items-center gap-1.5 rounded-xl bg-yellow-400 px-3.5 text-xs font-extrabold text-black transition hover:bg-yellow-300"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Ro‘yxatdan o‘tish</span>
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
