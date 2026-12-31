import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdminUser } from "@/lib/admin-auth";
import {
  hasPermission,
  readStoreAsync,
  writeStoreAsync,
} from "@/lib/studio-store";
import { ALL_PERMISSIONS, PermissionKey, StudioRole } from "@/types/admin";

const VALID_PERMS = new Set<PermissionKey>(ALL_PERMISSIONS.map((p) => p.key));

export async function GET() {
  const user = await getCurrentAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Kirish talab qilinadi" }, { status: 401 });
  }
  const store = await readStoreAsync(true);
  return NextResponse.json({ roles: store.roles });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentAdminUser();
  if (!hasPermission(user, "roles.manage")) {
    return NextResponse.json({ error: "Ruxsat yo‘q" }, { status: 403 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    description?: string;
    color?: string;
    permissions?: PermissionKey[];
  };

  const name = (body.name || "").trim();
  if (name.length < 2) {
    return NextResponse.json(
      { error: "Rol nomini kiriting (kamida 2 ta belgi)" },
      { status: 400 }
    );
  }

  const perms = Array.from(
    new Set(
      (body.permissions || []).filter((p): p is PermissionKey =>
        VALID_PERMS.has(p)
      )
    )
  );
  if (!perms.includes("content.view")) {
    perms.unshift("content.view");
  }

  const store = await readStoreAsync(true);
  const newRole: StudioRole = {
    id: `role-${Date.now()}`,
    name,
    description: (body.description || "").trim() || `${name} uchun maxsus rol`,
    color: body.color || "#38bdf8",
    permissions: perms,
  };

  store.roles.push(newRole);
  await writeStoreAsync(store);

  return NextResponse.json({ role: newRole, roles: store.roles }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const user = await getCurrentAdminUser();
  if (!hasPermission(user, "roles.manage")) {
    return NextResponse.json({ error: "Ruxsat yo‘q" }, { status: 403 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    id?: string;
    name?: string;
    description?: string;
    color?: string;
    permissions?: PermissionKey[];
  };

  const store = await readStoreAsync(true);
  const role = store.roles.find((r) => r.id === body.id);
  if (!role) {
    return NextResponse.json({ error: "Rol topilmadi" }, { status: 404 });
  }
  if (role.isSystem) {
    return NextResponse.json(
      { error: "Super Admin tizim rolini o‘zgartirib bo‘lmaydi" },
      { status: 400 }
    );
  }

  if (body.name?.trim()) role.name = body.name.trim();
  if (typeof body.description === "string") role.description = body.description.trim();
  if (body.color) role.color = body.color;
  if (Array.isArray(body.permissions)) {
    const perms = Array.from(
      new Set(body.permissions.filter((p): p is PermissionKey => VALID_PERMS.has(p)))
    );
    if (!perms.includes("content.view")) perms.unshift("content.view");
    role.permissions = perms;
  }

  await writeStoreAsync(store);
  return NextResponse.json({ role, roles: store.roles });
}

export async function DELETE(request: NextRequest) {
  const user = await getCurrentAdminUser();
  if (!hasPermission(user, "roles.manage")) {
    return NextResponse.json({ error: "Ruxsat yo‘q" }, { status: 403 });
  }

  const id = request.nextUrl.searchParams.get("id");
  const store = await readStoreAsync(true);
  const role = store.roles.find((r) => r.id === id);
  if (!role) {
    return NextResponse.json({ error: "Rol topilmadi" }, { status: 404 });
  }
  if (role.isSystem) {
    return NextResponse.json(
      { error: "Super Admin rolini o‘chirib bo‘lmaydi" },
      { status: 400 }
    );
  }

  const assignedUsers = store.users.some((u) => u.roleId === role.id);
  if (assignedUsers) {
    return NextResponse.json(
      { error: "Avval ushbu roldagi xodimlarni boshqa rolga o‘tkazing" },
      { status: 400 }
    );
  }

  store.roles = store.roles.filter((r) => r.id !== id);
  await writeStoreAsync(store);
  return NextResponse.json({ roles: store.roles });
}
