import { NextResponse } from "next/server";
import { isTmdbConfigured } from "@/lib/tmdb";
import { isSupabaseConfigured } from "@/lib/supabase-store";
import { LOCAL_CATALOG, MODULES } from "@/data/catalog";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    database: isSupabaseConfigured() ? "supabase-postgresql" : "local-json",
    supabaseConfigured: isSupabaseConfigured(),
    tmdbConfigured: isTmdbConfigured(),
    localItemsCount: LOCAL_CATALOG.length,
    modulesCount: MODULES.length,
    strictModuleIsolation: true,
  });
}
