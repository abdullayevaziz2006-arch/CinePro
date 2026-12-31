import { NextResponse } from "next/server";
import { isTmdbConfigured } from "@/lib/tmdb";
import { LOCAL_CATALOG, MODULES } from "@/data/catalog";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    tmdbConfigured: isTmdbConfigured(),
    localItemsCount: LOCAL_CATALOG.length,
    modulesCount: MODULES.length,
    strictModuleIsolation: true,
  });
}
