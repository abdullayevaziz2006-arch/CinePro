import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdminUser } from "@/lib/admin-auth";
import {
  hasPermission,
  hashPassword,
  readStoreAsync,
  toSafeUser,
  writeStoreAsync,
} from "@/lib/studio-store";
import { StudioUser } from "@/types/admin";

export async function GET() {
  const user = await getCurrentAdminUser();
  if (!hasPermission(user, "users.manage")) {
    return NextResponse.json({ error: "Ruxsat yo‘q" }, { status: 403 });
  }
  const store = await readStoreAsync(true);
  return NextResponse.json({
    users: store.users.map((u) => toSafeUser(u, store.roles)),
  });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentAdminUser();
  if (!hasPermission(user, "users.manage")) {
    return NextResponse.json({ error: "Ruxsat yo‘q" }, { status: 403 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    fullName?: string;
    username?: string;
    password?: string;
    roleId?: string;
  };

  const fullName = (body.fullName || "").trim();
  const username = (body.username || "").trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
  const password = body.password || "";
  const roleId = body.roleId || "";

  if (fullName.length < 2 || username.length < 3 || password.length < 4) {
    return NextResponse.json(
      { error: "Ism (min 2), login (min 3 harf/raqam) va parol (min 4 belgi) kiriting" },
      { status: 400 }
    );
  }

  const store = await readStoreAsync(true);
  if (!store.roles.some((r) => r.id === roleId)) {
    return NextResponse.json({ error: "Tanlangan rol topilmadi" }, { status: 400 });
  }
  if (store.users.some((u) => u.username.toLowerCase() === username)) {
    return NextResponse.json(
      { error: `"${username}" logini allaqachon band` },
      { status: 409 }
    );
  }

  const newUser: StudioUser = {
    id: `usr-${Date.now()}`,
    fullName,
    username,
    passwordHash: hashPassword(password),
    roleId,
    active: true,
    createdAt: new Date().toISOString(),
  };

  store.users.push(newUser);
  await writeStoreAsync(store);

  return NextResponse.json(
    {
      user: toSafeUser(newUser, store.roles),
      users: store.users.map((u) => toSafeUser(u, store.roles)),
    },
    { status: 201 }
  );
}

export async function PATCH(request: NextRequest) {
  const me = await getCurrentAdminUser();
  if (!hasPermission(me, "users.manage")) {
    return NextResponse.json({ error: "Ruxsat yo‘q" }, { status: 403 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    id?: string;
    roleId?: string;
    active?: boolean;
    newPassword?: string;
  };

  const store = await readStoreAsync(true);
  const target = store.users.find((u) => u.id === body.id);
  if (!target) {
    return NextResponse.json({ error: "Xodim topilmadi" }, { status: 404 });
  }

  if (body.roleId && store.roles.some((r) => r.id === body.roleId)) {
    if (target.id === me?.id) {
      return NextResponse.json(
        { error: "O‘z rolingizni o‘zgartira olmaysiz" },
        { status: 400 }
      );
    }
    target.roleId = body.roleId;
  }

  if (typeof body.active === "boolean") {
    if (target.id === me?.id && !body.active) {
      return NextResponse.json(
        { error: "O‘z hisobingizni bloklay olmaysiz" },
        { status: 400 }
      );
    }
    target.active = body.active;
  }

  if (body.newPassword && body.newPassword.length >= 4) {
    target.passwordHash = hashPassword(body.newPassword);
  }

  await writeStoreAsync(store);
  return NextResponse.json({
    users: store.users.map((u) => toSafeUser(u, store.roles)),
  });
}

export async function DELETE(request: NextRequest) {
  const me = await getCurrentAdminUser();
  if (!hasPermission(me, "users.manage")) {
    return NextResponse.json({ error: "Ruxsat yo‘q" }, { status: 403 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (id === me?.id) {
    return NextResponse.json(
      { error: "O‘z hisobingizni o‘chira olmaysiz" },
      { status: 400 }
    );
  }

  const store = await readStoreAsync(true);
  store.users = store.users.filter((u) => u.id !== id);
  await writeStoreAsync(store);
  return NextResponse.json({
    users: store.users.map((u) => toSafeUser(u, store.roles)),
  });
}
