import { NextRequest, NextResponse } from "next/server";
import { LOCAL_CATALOG, getModuleConfig } from "@/data/catalog";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length <= maxChars) {
      current = (current + " " + word).trim();
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const variant = request.nextUrl.searchParams.get("variant") || "poster";
  const fallbackTitle = request.nextUrl.searchParams.get("title") || "CinePro";

  const item = LOCAL_CATALOG.find((c) => c.id === id);
  const title = item?.title || fallbackTitle;
  const subtitle = item?.originalTitle || item?.tagline || "CinePro Original";
  const accent = item?.accentColor || "#eab308";
  const year = item?.year ? String(item.year) : "2025";
  const moduleLabel = item ? getModuleConfig(item.module).labelUz.toUpperCase() : "KINO";
  const genreLine = item?.genreNames.slice(0, 2).join(" • ") || "Kino";
  const isConcert = item?.contentType === "concert" || item?.contentType === "uz-video";

  // Deterministic geometric seed from id
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 997;
  }
  const cx1 = 20 + (hash % 60);
  const cy1 = 15 + ((hash * 7) % 40);
  const cx2 = 80 - (hash % 50);
  const cy2 = 75 - ((hash * 3) % 30);

  if (variant === "backdrop") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#09090b"/>
          <stop offset="55%" stop-color="${accent}" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#09090b"/>
        </linearGradient>
        <radialGradient id="orb1" cx="${cx1}%" cy="${cy1}%" r="55%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="orb2" cx="${cx2}%" cy="${cy2}%" r="50%">
          <stop offset="0%" stop-color="#facc15" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="#09090b"/>
      <rect width="1280" height="720" fill="url(#bg)"/>
      <rect width="1280" height="720" fill="url(#orb1)"/>
      <rect width="1280" height="720" fill="url(#orb2)"/>
      <g opacity="0.14" stroke="#ffffff" stroke-width="1" fill="none">
        <circle cx="960" cy="340" r="240"/>
        <circle cx="960" cy="340" r="170"/>
        <circle cx="960" cy="340" r="100"/>
        <line x1="700" y1="340" x2="1220" y2="340"/>
        <line x1="960" y1="80" x2="960" y2="600"/>
      </g>
      <text x="1220" y="670" text-anchor="end" fill="#ffffff" fill-opacity="0.12" font-family="system-ui, sans-serif" font-size="110" font-weight="900" letter-spacing="8">${escapeXml(moduleLabel)}</text>
    </svg>`;
    return new NextResponse(svg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=86400",
      },
    });
  }

  const titleLines = wrapLines(title, 15, 3);
  const startY = titleLines.length === 1 ? 470 : titleLines.length === 2 ? 440 : 412;

  const motif = isConcert
    ? `<g opacity="0.35" stroke="#ffffff" stroke-width="2" fill="none">
        <circle cx="200" cy="210" r="76" stroke="${accent}" stroke-width="3"/>
        <circle cx="200" cy="210" r="52"/>
        <path d="M180 235 V180 L228 168 V222" stroke="#facc15" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="172" cy="235" r="9" fill="#facc15"/>
        <circle cx="220" cy="222" r="9" fill="#facc15"/>
        <path d="M95 290 Q145 250 200 290 T305 290" stroke="${accent}" stroke-width="2.5"/>
       </g>`
    : `<g opacity="0.32" fill="none">
        <circle cx="200" cy="215" r="88" stroke="${accent}" stroke-width="2.5"/>
        <circle cx="200" cy="215" r="62" stroke="#ffffff" stroke-width="1.2" stroke-dasharray="6 6"/>
        <polygon points="186,185 234,215 186,245" fill="#ffffff" fill-opacity="0.75"/>
        <line x1="60" y1="325" x2="340" y2="325" stroke="#ffffff" stroke-opacity="0.25"/>
       </g>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
    <defs>
      <linearGradient id="pbg" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.62"/>
        <stop offset="48%" stop-color="#14141a"/>
        <stop offset="100%" stop-color="#09090b"/>
      </linearGradient>
      <radialGradient id="glow" cx="${cx1}%" cy="${cy1}%" r="65%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="#09090b" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="fade" x1="0" y1="0.4" x2="0" y2="1">
        <stop offset="0%" stop-color="#09090b" stop-opacity="0"/>
        <stop offset="70%" stop-color="#09090b" stop-opacity="0.88"/>
        <stop offset="100%" stop-color="#09090b" stop-opacity="0.98"/>
      </linearGradient>
    </defs>
    <rect width="400" height="600" fill="#0d0d11"/>
    <rect width="400" height="600" fill="url(#pbg)"/>
    <rect width="400" height="600" fill="url(#glow)"/>
    <rect x="16" y="16" width="368" height="568" rx="14" fill="none" stroke="#ffffff" stroke-opacity="0.1"/>
    ${motif}
    <rect width="400" height="600" fill="url(#fade)"/>
    <text x="200" y="92" text-anchor="middle" fill="#facc15" font-family="system-ui, sans-serif" font-size="13" font-weight="800" letter-spacing="4">${escapeXml(moduleLabel)} • ${escapeXml(year)}</text>
    ${titleLines
      .map(
        (line, idx) =>
          `<text x="200" y="${startY + idx * 36}" text-anchor="middle" fill="#ffffff" font-family="system-ui, sans-serif" font-size="28" font-weight="900" letter-spacing="0.5">${escapeXml(line)}</text>`
      )
      .join("")}
    <text x="200" y="534" text-anchor="middle" fill="#d4d4d8" font-family="system-ui, sans-serif" font-size="13" font-weight="600">${escapeXml(genreLine)}</text>
    <text x="200" y="560" text-anchor="middle" fill="#71717a" font-family="system-ui, sans-serif" font-size="11" letter-spacing="1.5">${escapeXml(subtitle.slice(0, 34).toUpperCase())}</text>
  </svg>`;

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
