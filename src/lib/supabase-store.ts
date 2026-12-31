import { CatalogItem } from "@/types/catalog";
import { ItemMediaOverride, StudioRole, StudioUser } from "@/types/admin";

export interface SupabaseViewerRow {
  id: string;
  full_name: string;
  email: string;
  password_hash: string;
  plan: "free" | "premium";
  created_at: string;
}

export interface SupabaseRoleRow {
  id: string;
  name: string;
  description: string;
  color: string;
  permissions: string[];
  is_system: boolean;
}

export interface SupabaseUserRow {
  id: string;
  full_name: string;
  username: string;
  password_hash: string;
  role_id: string;
  active: boolean;
  created_at: string;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

function getHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();
  const headers: Record<string, string> = {
    apikey: key,
    "Content-Type": "application/json",
    ...extra,
  };
  // Legacy JWT service_role keys start with "eyJ" and use Bearer auth;
  // Modern Supabase Secret keys ("sb_secret_...") authenticate via apikey header alone.
  if (key.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

function restUrl(table: string, query = ""): string {
  const base = process.env.SUPABASE_URL!.trim().replace(/\/+$/, "");
  return `${base}/rest/v1/${table}${query ? `?${query}` : ""}`;
}

export async function sbSelect<T>(table: string, query = "select=*"): Promise<T[] | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const res = await fetch(restUrl(table, query), {
      headers: getHeaders(),
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T[];
  } catch {
    return null;
  }
}

export async function sbUpsert(table: string, rows: unknown[]): Promise<boolean> {
  if (!isSupabaseConfigured() || rows.length === 0) return true;
  try {
    const res = await fetch(restUrl(table), {
      method: "POST",
      headers: getHeaders({
        Prefer: "resolution=merge-duplicates,return=minimal",
      }),
      body: JSON.stringify(rows),
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function sbDeleteNotIn(table: string, ids: string[]): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const query =
      ids.length > 0
        ? `id=not.in.(${ids.map((id) => `"${id.replace(/"/g, "")}"`).join(",")})`
        : "id=neq.__none__";
    await fetch(restUrl(table, query), {
      method: "DELETE",
      headers: getHeaders({ Prefer: "return=minimal" }),
      cache: "no-store",
    });
  } catch {
    // ignore cleanup error
  }
}

export async function sbUploadToStorage(
  folder: "posters" | "videos",
  filename: string,
  buffer: Buffer,
  contentType: string
): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  const base = process.env.SUPABASE_URL!.trim().replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();
  const objectPath = `${folder}/${filename}`;
  const uploadUrl = `${base}/storage/v1/object/cinepro-media/${objectPath}`;

  try {
    const uploadHeaders: Record<string, string> = {
      apikey: key,
      "Content-Type": contentType || "application/octet-stream",
      "x-upsert": "true",
    };
    if (key.startsWith("eyJ")) {
      uploadHeaders.Authorization = `Bearer ${key}`;
    }
    const res = await fetch(uploadUrl, {
      method: "POST",
      headers: uploadHeaders,
      body: new Uint8Array(buffer),
      cache: "no-store",
    });
    if (!res.ok) return null;
    return `${base}/storage/v1/object/public/cinepro-media/${objectPath}`;
  } catch {
    return null;
  }
}

export function mapRolesFromDb(rows: SupabaseRoleRow[]): StudioRole[] {
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    color: r.color,
    permissions: (r.permissions || []) as StudioRole["permissions"],
    isSystem: r.is_system,
  }));
}

export function mapUsersFromDb(rows: SupabaseUserRow[]): StudioUser[] {
  return rows.map((u) => ({
    id: u.id,
    fullName: u.full_name,
    username: u.username,
    passwordHash: u.password_hash,
    roleId: u.role_id,
    active: u.active,
    createdAt: u.created_at,
  }));
}

export function mapItemsFromDb(
  rows: Array<{ id: string; data: CatalogItem }>
): CatalogItem[] {
  return rows.map((r) => r.data);
}

export function mapOverridesFromDb(
  rows: Array<{ id: string; data: ItemMediaOverride }>
): Record<string, ItemMediaOverride> {
  const out: Record<string, ItemMediaOverride> = {};
  for (const r of rows) {
    out[r.id] = r.data;
  }
  return out;
}
