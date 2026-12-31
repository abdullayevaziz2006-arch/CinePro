import { NextRequest, NextResponse } from "next/server";
import { readStoreAsync, verifyPassword } from "@/lib/studio-store";
import {
  VIEWER_COOKIE,
  createViewerToken,
  getCurrentViewer,
  toSafeViewer,
} from "@/lib/viewer-auth";

export async function GET() {
  const viewer = await getCurrentViewer();
  return NextResponse.json({ viewer });
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
  };

  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email va parolni kiriting" },
      { status: 400 }
    );
  }

  const store = await readStoreAsync(true);
  const found = store.viewers.find((v) => v.email.toLowerCase() === email);
  if (!found || !verifyPassword(password, found.passwordHash)) {
    return NextResponse.json(
      { error: "Email yoki parol noto‘g‘ri" },
      { status: 401 }
    );
  }

  const token = createViewerToken(found.id);
  const res = NextResponse.json({ viewer: toSafeViewer(found) });
  res.cookies.set(VIEWER_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(VIEWER_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
