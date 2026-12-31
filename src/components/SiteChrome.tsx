"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, Shield } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SafeViewerUser } from "@/lib/studio-store";

export function SiteChrome({
  tmdbConfigured,
  initialViewer,
  children,
}: {
  tmdbConfigured: boolean;
  initialViewer: SafeViewerUser | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  // Completely isolated standalone Studio Admin chrome (zero consumer Navbar/Footer!)
  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-[#070709] text-zinc-100">
        <header className="sticky top-0 z-40 border-b border-zinc-800/90 bg-[#0b0b0f]/95 backdrop-blur-xl">
          <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-yellow-400 text-black">
                <Shield className="h-4 w-4" strokeWidth={2.5} />
              </span>
              <span className="text-sm font-black tracking-wider text-white">
                CINE<span className="text-yellow-400">PRO</span>{" "}
                <span className="ml-1 rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-zinc-300">
                  Studio Admin
                </span>
              </span>
            </div>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition hover:border-yellow-400/50 hover:text-yellow-300"
            >
              Asosiy saytni ochish
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>
        <main>{children}</main>
      </div>
    );
  }

  // Consumer cinema layout
  return (
    <>
      <Navbar tmdbConfigured={tmdbConfigured} initialViewer={initialViewer} />
      <main className="min-h-[calc(100vh-140px)]">{children}</main>
      <footer className="mt-16 border-t border-zinc-800/80 bg-[#0b0b0e]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-zinc-500 sm:flex-row sm:px-6">
          <div>
            <span className="font-black tracking-wider text-zinc-200">
              CINE<span className="text-yellow-400">PRO</span>
            </span>{" "}
            — Onlayn kinoteatr platformasi (Next.js + HLS + TMDB Live)
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/movies/movies" className="hover:text-yellow-400">
              Filmlar
            </Link>
            <Link href="/movies/series" className="hover:text-yellow-400">
              Seriallar
            </Link>
            <Link href="/movies/concerts" className="hover:text-yellow-400">
              Konsertlar
            </Link>
            <Link href="/login" className="hover:text-yellow-400">
              Kirish
            </Link>
            <Link href="/audit" className="text-emerald-400 hover:underline">
              Texnik Audit
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
