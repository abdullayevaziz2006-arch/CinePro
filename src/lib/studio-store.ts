import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import { CatalogItem } from "@/types/catalog";
import { REAL_FULL_MOVIES } from "@/data/real-movies";
import {
  ItemMediaOverride,
  PermissionKey,
  SafeStudioUser,
  StudioRole,
  StudioUser,
} from "@/types/admin";
import {
  SupabaseRoleRow,
  SupabaseUserRow,
  SupabaseViewerRow,
  isSupabaseConfigured,
  mapItemsFromDb,
  mapOverridesFromDb,
  mapRolesFromDb,
  mapUsersFromDb,
  sbDeleteNotIn,
  sbSelect,
  sbUpsert,
} from "@/lib/supabase-store";

export interface ViewerUser {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  plan: "free" | "premium";
  createdAt: string;
}

export interface SafeViewerUser {
  id: string;
  fullName: string;
  email: string;
  plan: "free" | "premium";
  createdAt: string;
}

export interface StudioStoreData {
  roles: StudioRole[];
  users: StudioUser[];
  viewers: ViewerUser[];
  customItems: CatalogItem[];
  overrides: Record<string, ItemMediaOverride>;
  deletedIds: string[];
}

const IS_SERVERLESS = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);

const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), "cinepro-studio-data")
  : path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "studio-store.json");

const globalForStore = globalThis as unknown as {
  __cineproStudioStore?: StudioStoreData;
  __cineproDbCacheAt?: number;
};

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function createInitialStore(): StudioStoreData {
  const roles: StudioRole[] = [
    {
      id: "role-super-admin",
      name: "Super Admin",
      description: "To‘liq boshqaruv: kontent, rollar, xodimlar va media",
      color: "#facc15",
      permissions: [
        "content.view",
        "content.create",
        "content.edit_meta",
        "content.delete",
        "media.upload_video",
        "media.upload_poster",
        "roles.manage",
        "users.manage",
      ],
      isSystem: true,
    },
    {
      id: "role-montajor",
      name: "Montajor",
      description:
        "Faqat video fayl (MP4/HLS) va treylerlarni yuklaydi va yangilaydi",
      color: "#38bdf8",
      permissions: ["content.view", "media.upload_video"],
    },
    {
      id: "role-poster",
      name: "Poster / Oblojkachi",
      description:
        "Faqat film va konsertlar uchun poster (2:3) va banner (16:9) yuklaydi",
      color: "#c084fc",
      permissions: ["content.view", "media.upload_poster"],
    },
    {
      id: "role-content-manager",
      name: "Kontent Menejer",
      description: "Yangi filmlar qo‘shadi, janr va tavsiflarni to‘ldiradi",
      color: "#34d399",
      permissions: ["content.view", "content.create", "content.edit_meta"],
    },
  ];

  const now = new Date().toISOString();
  const users: StudioUser[] = [
    {
      id: "usr-admin",
      fullName: "Bosh Administrator",
      username: "admin",
      passwordHash: hashPassword("admin123"),
      roleId: "role-super-admin",
      active: true,
      createdAt: now,
    },
    {
      id: "usr-montajor",
      fullName: "Aziz Montajor",
      username: "montajor",
      passwordHash: hashPassword("123456"),
      roleId: "role-montajor",
      active: true,
      createdAt: now,
    },
    {
      id: "usr-dizayner",
      fullName: "Madina Dizayner",
      username: "dizayner",
      passwordHash: hashPassword("123456"),
      roleId: "role-poster",
      active: true,
      createdAt: now,
    },
  ];

  return {
    roles,
    users,
    viewers: [],
    customItems: [...REAL_FULL_MOVIES],
    overrides: {},
    deletedIds: [],
  };
}

export function readStoreLocal(): StudioStoreData {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, "utf8");
      const parsed = JSON.parse(raw) as Partial<StudioStoreData>;
      const fallback = createInitialStore();
      const loaded: StudioStoreData = {
        roles: parsed.roles?.length ? parsed.roles : fallback.roles,
        users: parsed.users?.length ? parsed.users : fallback.users,
        viewers: parsed.viewers ?? [],
        customItems: parsed.customItems ?? fallback.customItems,
        overrides: parsed.overrides ?? {},
        deletedIds: parsed.deletedIds ?? [],
      };
      globalForStore.__cineproStudioStore = loaded;
      return loaded;
    }

    if (globalForStore.__cineproStudioStore) {
      return globalForStore.__cineproStudioStore;
    }

    const initial = createInitialStore();
    globalForStore.__cineproStudioStore = initial;
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), "utf8");
    } catch {
      // Serverless /tmp write best-effort
    }
    return initial;
  } catch {
    if (!globalForStore.__cineproStudioStore) {
      globalForStore.__cineproStudioStore = createInitialStore();
    }
    return globalForStore.__cineproStudioStore;
  }
}

export function writeStoreLocal(data: StudioStoreData): void {
  globalForStore.__cineproStudioStore = data;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Keep in-memory state if filesystem is read-only
  }
}

/**
 * Permanent Cloud Database (Supabase PostgreSQL) read with automatic first-run seeding
 * and seamless local JSON fallback when Supabase env vars are not set.
 */
export async function readStoreAsync(forceFresh = false): Promise<StudioStoreData> {
  if (!isSupabaseConfigured()) {
    return readStoreLocal();
  }

  // Short 3-second in-instance cache to keep parallel RSC renders snappy
  if (
    !forceFresh &&
    globalForStore.__cineproStudioStore &&
    globalForStore.__cineproDbCacheAt &&
    Date.now() - globalForStore.__cineproDbCacheAt < 3000
  ) {
    return globalForStore.__cineproStudioStore;
  }

  const [rolesRows, usersRows, viewersRows, itemsRows, overridesRows, deletedRows] =
    await Promise.all([
      sbSelect<SupabaseRoleRow>("studio_roles", "select=*&order=created_at.asc"),
      sbSelect<SupabaseUserRow>("studio_users", "select=*&order=created_at.asc"),
      sbSelect<SupabaseViewerRow>("viewer_users", "select=*&order=created_at.desc"),
      sbSelect<{ id: string; data: CatalogItem }>(
        "studio_items",
        "select=id,data&order=created_at.desc"
      ),
      sbSelect<{ id: string; data: ItemMediaOverride }>(
        "studio_overrides",
        "select=id,data"
      ),
      sbSelect<{ id: string }>("studio_deleted", "select=id"),
    ]);

  // If Supabase tables are unreachable (e.g., schema not run yet), fall back safely
  if (rolesRows === null || usersRows === null) {
    return readStoreLocal();
  }

  // First-run auto-seed into empty Supabase database!
  if (rolesRows.length === 0 && usersRows.length === 0) {
    const initial = createInitialStore();
    await writeStoreAsync(initial);
    return initial;
  }

  const loaded: StudioStoreData = {
    roles: mapRolesFromDb(rolesRows),
    users: mapUsersFromDb(usersRows),
    viewers: (viewersRows || []).map((v) => ({
      id: v.id,
      fullName: v.full_name,
      email: v.email,
      passwordHash: v.password_hash,
      plan: v.plan,
      createdAt: v.created_at,
    })),
    customItems: mapItemsFromDb(itemsRows || []),
    overrides: mapOverridesFromDb(overridesRows || []),
    deletedIds: (deletedRows || []).map((d) => d.id),
  };

  globalForStore.__cineproStudioStore = loaded;
  globalForStore.__cineproDbCacheAt = Date.now();
  return loaded;
}

export async function writeStoreAsync(data: StudioStoreData): Promise<void> {
  writeStoreLocal(data);
  globalForStore.__cineproDbCacheAt = Date.now();

  if (!isSupabaseConfigured()) return;

  // 1. Sync roles first (studio_users references role_id)
  await sbUpsert(
    "studio_roles",
    data.roles.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      color: r.color,
      permissions: r.permissions,
      is_system: Boolean(r.isSystem),
    }))
  );

  // 2. Sync users, viewers, items, overrides, deletedIds in parallel
  await Promise.all([
    sbUpsert(
      "studio_users",
      data.users.map((u) => ({
        id: u.id,
        full_name: u.fullName,
        username: u.username,
        password_hash: u.passwordHash,
        role_id: u.roleId,
        active: u.active,
        created_at: u.createdAt,
      }))
    ),
    sbUpsert(
      "viewer_users",
      data.viewers.map((v) => ({
        id: v.id,
        full_name: v.fullName,
        email: v.email,
        password_hash: v.passwordHash,
        plan: v.plan,
        created_at: v.createdAt,
      }))
    ),
    sbUpsert(
      "studio_items",
      data.customItems.map((item) => ({
        id: item.id,
        module: item.module,
        module_id: item.moduleId,
        title: item.title,
        year: item.year,
        data: item,
        updated_at: new Date().toISOString(),
      }))
    ),
    sbUpsert(
      "studio_overrides",
      Object.values(data.overrides).map((ov) => ({
        id: ov.id,
        data: ov,
        updated_at: ov.updatedAt || new Date().toISOString(),
      }))
    ),
    sbUpsert(
      "studio_deleted",
      data.deletedIds.map((id) => ({ id }))
    ),
  ]);

  // 3. Remove deleted rows from tables so deletions persist cleanly
  await Promise.all([
    sbDeleteNotIn("studio_users", data.users.map((u) => u.id)),
    sbDeleteNotIn("studio_items", data.customItems.map((i) => i.id)),
    sbDeleteNotIn("studio_overrides", Object.keys(data.overrides)),
    sbDeleteNotIn("studio_deleted", data.deletedIds),
  ]);
  await sbDeleteNotIn("studio_roles", data.roles.map((r) => r.id));
}

export function toSafeUser(user: StudioUser, roles: StudioRole[]): SafeStudioUser {
  const role = roles.find((r) => r.id === user.roleId) ?? roles[0];
  return {
    id: user.id,
    fullName: user.fullName,
    username: user.username,
    roleId: user.roleId,
    roleName: role?.name ?? "Noma'lum",
    roleColor: role?.color ?? "#a1a1aa",
    permissions: role?.permissions ?? [],
    active: user.active,
    createdAt: user.createdAt,
  };
}

export function hasPermission(
  user: SafeStudioUser | null,
  perm: PermissionKey
): boolean {
  if (!user || !user.active) return false;
  return user.permissions.includes(perm);
}
