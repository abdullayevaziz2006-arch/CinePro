import crypto from "crypto";
import { cookies } from "next/headers";
import { SafeViewerUser, ViewerUser, readStoreAsync } from "@/lib/studio-store";

export const VIEWER_COOKIE = "cinepro_viewer_session";

function getViewerSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.TMDB_API_KEY ||
    "cinepro-viewer-secret-2026"
  );
}

export function toSafeViewer(v: ViewerUser): SafeViewerUser {
  return {
    id: v.id,
    fullName: v.fullName,
    email: v.email,
    plan: v.plan,
    createdAt: v.createdAt,
  };
}

export function createViewerToken(viewerId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ vid: viewerId, iat: Date.now() })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getViewerSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyViewerToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getViewerSecret())
    .update(payload)
    .digest("base64url");
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { vid?: string };
    return parsed.vid ?? null;
  } catch {
    return null;
  }
}

export async function getCurrentViewer(): Promise<SafeViewerUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(VIEWER_COOKIE)?.value;
  if (!token) return null;
  const vid = verifyViewerToken(token);
  if (!vid) return null;
  const store = await readStoreAsync();
  const found = store.viewers.find((v) => v.id === vid);
  return found ? toSafeViewer(found) : null;
}
