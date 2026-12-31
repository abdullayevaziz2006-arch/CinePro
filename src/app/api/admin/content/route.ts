import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdminUser } from "@/lib/admin-auth";
import {
  hasPermission,
  readStoreAsync,
  writeStoreAsync,
} from "@/lib/studio-store";
import { getAllCatalogItems } from "@/lib/filter-engine";
import {
  GENRES,
  STREAM_BIG_BUCK_BUNNY,
  getModuleConfig,
} from "@/data/catalog";
import {
  CatalogItem,
  ModuleSlug,
  ProviderSlug,
  VideoQuality,
} from "@/types/catalog";

function parseYoutubeId(input?: string): string | undefined {
  const raw = (input || "").trim();
  if (!raw) return undefined;
  const m = raw.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (m) return m[1];
  return raw;
}

export async function GET() {
  const user = await getCurrentAdminUser();
  if (!hasPermission(user, "content.view")) {
    return NextResponse.json({ error: "Kirish talab qilinadi" }, { status: 401 });
  }
  const { items } = await getAllCatalogItems();
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentAdminUser();
  if (!hasPermission(user, "content.create")) {
    return NextResponse.json({ error: "Yangi kontent qo‘shishga ruxsat yo‘q" }, { status: 403 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    title?: string;
    originalTitle?: string;
    description?: string;
    module?: Exclude<ModuleSlug, "all">;
    genres?: string[];
    year?: number;
    country?: string;
    provider?: ProviderSlug;
    quality?: VideoQuality;
    ageRating?: "0+" | "6+" | "12+" | "16+" | "18+";
    ratingImdb?: number;
    ratingKp?: number;
    durationMinutes?: number;
    isFree?: boolean;
    isUzbek?: boolean;
    posterUrl?: string;
    backdropUrl?: string;
    hlsUrl?: string;
    youtubeTrailerKey?: string;
    cast?: string[];
  };

  const title = (body.title || "").trim();
  if (title.length < 2) {
    return NextResponse.json({ error: "Nomini kiriting" }, { status: 400 });
  }

  const targetModule = body.module || "movies";
  const modCfg = getModuleConfig(targetModule);

  // Strict module-genre guard (prevents Cinerama's concert-in-movies leak at creation time!)
  const requestedGenres = body.genres?.length ? body.genres : [];
  if (
    targetModule === "movies" &&
    requestedGenres.some((g) => ["concert", "live-music", "pop-uz", "humor", "tv-show", "podcast"].includes(g))
  ) {
    return NextResponse.json(
      {
        error:
          "Konsert yoki TV-shou janridagi kontentni «Filmlar» bo‘limiga qo‘shib bo‘lmaydi. «Konsertlar» yoki «Uz Video» bo‘limini tanlang!",
      },
      { status: 400 }
    );
  }

  const allowedModuleGenres = GENRES.filter((g) =>
    g.modules.includes(targetModule)
  );
  const validGenres = requestedGenres.filter((id) =>
    allowedModuleGenres.some((g) => g.id === id)
  );
  const finalGenreIds =
    validGenres.length > 0
      ? validGenres
      : [allowedModuleGenres[0]?.id || "drama"];
  const finalGenreNames = finalGenreIds.map(
    (id) => GENRES.find((g) => g.id === id)?.nameUz || id
  );

  const id = `studio-${targetModule}-${Date.now()}`;
  const contentType = modCfg.allowedContentTypes[0] || "movie";

  const newItem: CatalogItem = {
    id,
    source: "local",
    module: targetModule,
    moduleId: modCfg.moduleId,
    contentType,
    title,
    originalTitle: body.originalTitle?.trim() || title,
    description:
      body.description?.trim() ||
      `${title} — CinePro Admin Panel orqali yuklangan kontent.`,
    year: Number(body.year) || new Date().getFullYear(),
    country: body.country?.trim() || "O'zbekiston",
    genres: finalGenreIds,
    genreNames: finalGenreNames,
    ratingImdb: Number(body.ratingImdb) || 7.5,
    ratingKp: Number(body.ratingKp) || 7.4,
    ageRating: body.ageRating || "12+",
    quality: body.quality || "Full HD",
    durationMinutes: Number(body.durationMinutes) || 105,
    provider: body.provider || "original",
    isFree: body.isFree ?? true,
    isUzbek: body.isUzbek ?? true,
    downloadable: true,
    languages: body.isUzbek === false ? ["Русский", "English"] : ["O'zbekcha"],
    cast: body.cast?.length ? body.cast : ["Studio Cast"],
    posterUrl:
      body.posterUrl?.trim() ||
      `/api/poster/${id}?title=${encodeURIComponent(title)}`,
    backdropUrl:
      body.backdropUrl?.trim() ||
      body.posterUrl?.trim() ||
      `/api/poster/${id}?variant=backdrop&title=${encodeURIComponent(title)}`,
    hlsUrl: body.hlsUrl?.trim() || STREAM_BIG_BUCK_BUNNY,
    youtubeTrailerKey: parseYoutubeId(body.youtubeTrailerKey),
    accentColor: "#eab308",
    featured: false,
    popularity: 96,
  };

  const store = await readStoreAsync(true);
  store.customItems.unshift(newItem);
  await writeStoreAsync(store);

  return NextResponse.json({ item: newItem }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const user = await getCurrentAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Kirish talab qilinadi" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    id?: string;
    title?: string;
    description?: string;
    posterUrl?: string;
    backdropUrl?: string;
    hlsUrl?: string;
    youtubeTrailerKey?: string;
  };

  const id = body.id?.trim();
  if (!id) {
    return NextResponse.json({ error: "Kontent ID ko‘rsatilmagan" }, { status: 400 });
  }

  const wantsVideo =
    body.hlsUrl !== undefined || body.youtubeTrailerKey !== undefined;
  const wantsPoster =
    body.posterUrl !== undefined || body.backdropUrl !== undefined;
  const wantsMeta =
    body.title !== undefined || body.description !== undefined;

  if (wantsVideo && !hasPermission(user, "media.upload_video")) {
    return NextResponse.json(
      { error: "Video yuklashga ruxsatingiz yo‘q (faqat Montajor / Admin)" },
      { status: 403 }
    );
  }
  if (wantsPoster && !hasPermission(user, "media.upload_poster")) {
    return NextResponse.json(
      { error: "Poster/oblojka yuklashga ruxsatingiz yo‘q (faqat Dizayner / Admin)" },
      { status: 403 }
    );
  }
  if (wantsMeta && !hasPermission(user, "content.edit_meta")) {
    return NextResponse.json(
      { error: "Ma’lumotlarni tahrirlashga ruxsatingiz yo‘q" },
      { status: 403 }
    );
  }

  const store = await readStoreAsync(true);
  const prev = store.overrides[id] || { id, updatedAt: new Date().toISOString() };
  const next = {
    ...prev,
    ...(wantsMeta && body.title !== undefined ? { title: body.title.trim() } : {}),
    ...(wantsMeta && body.description !== undefined
      ? { description: body.description.trim() }
      : {}),
    ...(wantsPoster && body.posterUrl !== undefined
      ? { posterUrl: body.posterUrl.trim() }
      : {}),
    ...(wantsPoster && body.backdropUrl !== undefined
      ? { backdropUrl: body.backdropUrl.trim() }
      : {}),
    ...(wantsVideo && body.hlsUrl !== undefined
      ? { hlsUrl: body.hlsUrl.trim() }
      : {}),
    ...(wantsVideo && body.youtubeTrailerKey !== undefined
      ? { youtubeTrailerKey: parseYoutubeId(body.youtubeTrailerKey) || "" }
      : {}),
    updatedBy: `${user.fullName} (${user.roleName})`,
    updatedAt: new Date().toISOString(),
  };

  store.overrides[id] = next;

  // Also update customItem directly if it lives there
  const customIdx = store.customItems.findIndex((c) => c.id === id);
  if (customIdx !== -1) {
    const existing = store.customItems[customIdx];
    store.customItems[customIdx] = {
      ...existing,
      ...(next.title ? { title: next.title } : {}),
      ...(next.description ? { description: next.description } : {}),
      ...(next.posterUrl ? { posterUrl: next.posterUrl } : {}),
      ...(next.backdropUrl ? { backdropUrl: next.backdropUrl } : {}),
      ...(next.hlsUrl ? { hlsUrl: next.hlsUrl } : {}),
      ...(next.youtubeTrailerKey !== undefined
        ? { youtubeTrailerKey: next.youtubeTrailerKey || undefined }
        : {}),
    };
  }

  await writeStoreAsync(store);
  return NextResponse.json({ ok: true, override: next });
}

export async function DELETE(request: NextRequest) {
  const user = await getCurrentAdminUser();
  if (!hasPermission(user, "content.delete")) {
    return NextResponse.json(
      { error: "Kontentni o‘chirishga ruxsatingiz yo‘q" },
      { status: 403 }
    );
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID kerak" }, { status: 400 });
  }

  const store = await readStoreAsync(true);
  store.customItems = store.customItems.filter((c) => c.id !== id);
  delete store.overrides[id];
  if (!store.deletedIds.includes(id)) {
    store.deletedIds.push(id);
  }
  await writeStoreAsync(store);

  return NextResponse.json({ ok: true });
}
