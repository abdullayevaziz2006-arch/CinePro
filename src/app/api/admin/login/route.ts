import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  createSessionToken,
  getCurrentAdminUser,
} from "@/lib/admin-auth";
import { readStoreAsync, toSafeUser, verifyPassword } from "@/lib/studio-store";

export async function GET() {
  const user = await getCurrentAdminUser();
  return NextResponse.json({ user });
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as {
    username?: string;
    password?: string;
  };
  const username = (body.username || "").trim().toLowerCase();
  const password = body.password || "";

  if (!username || !password) {
    return NextResponse.json(
      { error: "Login va parolni kiriting" },
      { status: 400 }
    );
  }

  const store = await readStoreAsync(true);
  const found = store.users.find(
    (u) => u.username.toLowerCase() === username
  );

  if (!found || !verifyPassword(password, found.passwordHash)) {
    return NextResponse.json(
      { error: "Login yoki parol noto‘g‘ri" },
      { status: 401 }
    );
  }

  if (!found.active) {
    return NextResponse.json(
      { error: "Ushbu hisob bloklangan. Administratorga murojaat qiling." },
      { status: 403 }
    );
  }

  const token = createSessionToken(found.id);
  const safeUser = toSafeUser(found, store.roles);

  const res = NextResponse.json({ user: safeUser });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
