import { NextRequest, NextResponse } from "next/server";
import {
  hashPassword,
  readStoreAsync,
  writeStoreAsync,
} from "@/lib/studio-store";
import {
  VIEWER_COOKIE,
  createViewerToken,
  toSafeViewer,
} from "@/lib/viewer-auth";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as {
    fullName?: string;
    email?: string;
    password?: string;
  };

  const fullName = (body.fullName || "").trim();
  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";

  if (fullName.length < 2) {
    return NextResponse.json(
      { error: "Ismingizni kiriting (kamida 2 ta harf)" },
      { status: 400 }
    );
  }
  if (!email.includes("@") || email.length < 5) {
    return NextResponse.json(
      { error: "To‘g‘ri email manzil kiriting" },
      { status: 400 }
    );
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "Parol kamida 6 ta belgidan iborat bo‘lishi kerak" },
      { status: 400 }
    );
  }

  const store = await readStoreAsync(true);
  if (store.viewers.some((v) => v.email.toLowerCase() === email)) {
    return NextResponse.json(
      { error: "Bu email bilan akkaunt allaqachon ro‘yxatdan o‘tgan" },
      { status: 409 }
    );
  }

  const newViewer = {
    id: `vw-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    fullName,
    email,
    passwordHash: hashPassword(password),
    plan: "free" as const,
    createdAt: new Date().toISOString(),
  };

  store.viewers.push(newViewer);
  await writeStoreAsync(store);

  const token = createViewerToken(newViewer.id);
  const res = NextResponse.json(
    { viewer: toSafeViewer(newViewer) },
    { status: 201 }
  );
  res.cookies.set(VIEWER_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
