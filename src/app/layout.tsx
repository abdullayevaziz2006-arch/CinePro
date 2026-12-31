import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { isTmdbConfigured } from "@/lib/tmdb";
import { getCurrentViewer } from "@/lib/viewer-auth";
import { SiteChrome } from "@/components/SiteChrome";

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

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tmdbConfigured = isTmdbConfigured();
  const viewer = await getCurrentViewer();

  return (
    <html lang="uz" className={inter.variable}>
      <body className="min-h-screen bg-[#09090b] font-sans text-zinc-100 antialiased">
        <SiteChrome tmdbConfigured={tmdbConfigured} initialViewer={viewer}>
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
