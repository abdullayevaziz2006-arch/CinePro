import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { isTmdbConfigured } from "@/lib/tmdb";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "CinePro — Zamonaviy Onlayn Kinoteatr & Qat’iy Filtr Arxitekturasi",
  description:
    "Next.js App Router, qat’iy modul izolyatsiyasiga ega filtr API, HLS video pleyer va TMDB integratsiyali zamonaviy kinoteatr platformasi.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tmdbConfigured = isTmdbConfigured();

  return (
    <html lang="uz" className={inter.variable}>
      <body className="min-h-screen bg-[#09090b] font-sans text-zinc-100 antialiased">
        <Navbar tmdbConfigured={tmdbConfigured} />
        <main className="min-h-[calc(100vh-140px)]">{children}</main>
        <footer className="mt-16 border-t border-zinc-800/80 bg-[#0b0b0e]">
          <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-zinc-500 sm:flex-row sm:px-6">
            <div>
              <span className="font-black tracking-wider text-zinc-200">
                CINE<span className="text-yellow-400">PRO</span>
              </span>{" "}
              — Onlayn kinoteatr arxitekturasi (Next.js + HLS + TMDB Ready)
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
              <Link href="/audit" className="text-emerald-400 hover:underline">
                Texnik Audit
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
