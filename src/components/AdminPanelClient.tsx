"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  ExternalLink,
  Film,
  ImagePlus,
  KeyRound,
  LogOut,
  Plus,
  Search,
  Shield,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  Users,
  Video,
  X,
} from "lucide-react";
import {
  ALL_PERMISSIONS,
  PermissionKey,
  SafeStudioUser,
  StudioRole,
} from "@/types/admin";
import {
  CatalogItem,
  ModuleSlug,
  ProviderSlug,
  VideoQuality,
} from "@/types/catalog";
import { GENRES, MODULES, PROVIDERS, getModuleConfig } from "@/data/catalog";

type AdminTab = "content" | "roles" | "users";

const ROLE_COLORS = [
  "#facc15",
  "#38bdf8",
  "#c084fc",
  "#34d399",
  "#fb7185",
  "#fb923c",
];

export function AdminPanelClient({
  initialUser,
  dbConnected,
}: {
  initialUser: SafeStudioUser | null;
  dbConnected: boolean;
}) {
  const [user, setUser] = useState<SafeStudioUser | null>(initialUser);
  const [tab, setTab] = useState<AdminTab>("content");
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Login form state
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Studio data
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [roles, setRoles] = useState<StudioRole[]>([]);
  const [users, setUsers] = useState<SafeStudioUser[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Content list filters
  const [searchQ, setSearchQ] = useState("");
  const [filterModule, setFilterModule] = useState<ModuleSlug>("all");

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [videoModalItem, setVideoModalItem] = useState<CatalogItem | null>(null);
  const [posterModalItem, setPosterModalItem] = useState<CatalogItem | null>(null);
  const [editModalItem, setEditModalItem] = useState<CatalogItem | null>(null);

  const showToast = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const can = useCallback(
    (perm: PermissionKey) => Boolean(user?.permissions.includes(perm)),
    [user]
  );

  const loadData = useCallback(async (activeUser: SafeStudioUser) => {
    setLoadingData(true);
    try {
      const reqs: Promise<void>[] = [];

      if (activeUser.permissions.includes("content.view")) {
        reqs.push(
          fetch("/api/admin/content")
            .then((r) => (r.ok ? r.json() : { items: [] }))
            .then((d) => setItems(d.items || []))
        );
      }
      if (
        activeUser.permissions.includes("roles.manage") ||
        activeUser.permissions.includes("users.manage")
      ) {
        reqs.push(
          fetch("/api/admin/roles")
            .then((r) => (r.ok ? r.json() : { roles: [] }))
            .then((d) => setRoles(d.roles || []))
        );
      }
      if (activeUser.permissions.includes("users.manage")) {
        reqs.push(
          fetch("/api/admin/users")
            .then((r) => (r.ok ? r.json() : { users: [] }))
            .then((d) => setUsers(d.users || []))
        );
      }
      await Promise.all(reqs);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadData(user);
    }
  }, [user, loadData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: loginUsername,
          password: loginPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast("err", json.error || "Kirishda xatolik");
      } else {
        setUser(json.user);
        setTab("content");
        showToast("ok", `Xush kelibsiz, ${json.user.fullName}!`);
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    setUser(null);
    setItems([]);
    setRoles([]);
    setUsers([]);
    setLoginUsername("");
    setLoginPassword("");
  };

  // ==================== LOGIN SCREEN ====================
  if (!user) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
        <div className="rounded-3xl border border-zinc-800 bg-[#121216] p-7 shadow-2xl">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-yellow-400 text-black">
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-black text-white">Studio Admin</h1>
              <p className="text-xs text-zinc-400">
                Rolingizga mos login va parol bilan kiring
              </p>
            </div>
          </div>

          {toast && (
            <div
              className={`mt-4 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                toast.type === "err"
                  ? "border-red-500/40 bg-red-950/40 text-red-300"
                  : "border-emerald-500/40 bg-emerald-950/40 text-emerald-300"
              }`}
            >
              {toast.text}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
                Login
              </label>
              <input
                type="text"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="masalan: admin"
                required
                className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 text-sm text-white outline-none focus:border-yellow-400"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
                Parol
              </label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 text-sm text-white outline-none focus:border-yellow-400"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="h-11 w-full rounded-xl bg-yellow-400 text-sm font-extrabold text-black transition hover:bg-yellow-300 disabled:opacity-50"
            >
              {loginLoading ? "Tekshirilmoqda..." : "Kirish"}
            </button>
          </form>

          {/* Quick Demo Accounts */}
          <div className="mt-6 border-t border-zinc-800 pt-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Tezkor sinov hisoblari (1 klikda to‘ldirish)
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2">
              {[
                { label: "Super Admin", u: "admin", p: "admin123", color: "#facc15" },
                { label: "Montajor (faqat video)", u: "montajor", p: "123456", color: "#38bdf8" },
                { label: "Poster / Oblojkachi (faqat rasm)", u: "dizayner", p: "123456", color: "#c084fc" },
              ].map((acc) => (
                <button
                  key={acc.u}
                  type="button"
                  onClick={() => {
                    setLoginUsername(acc.u);
                    setLoginPassword(acc.p);
                  }}
                  className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-left text-xs transition hover:border-zinc-600"
                >
                  <span className="font-bold" style={{ color: acc.color }}>
                    {acc.label}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-400">
                    {acc.u} / {acc.p}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== AUTHENTICATED STUDIO PANEL ====================
  const visibleItems = items.filter((item) => {
    if (filterModule !== "all" && item.module !== filterModule) return false;
    if (searchQ.trim()) {
      const needle = searchQ.trim().toLowerCase();
      return (
        item.title.toLowerCase().includes(needle) ||
        item.genreNames.some((g) => g.toLowerCase().includes(needle))
      );
    }
    return true;
  });

  const handleDeleteContent = async (id: string, title: string) => {
    if (!confirm(`"${title}" ni o‘chirishni tasdiqlaysizmi?`)) return;
    const res = await fetch(`/api/admin/content?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
      showToast("ok", "Kontent o‘chirildi");
    } else {
      const j = await res.json();
      showToast("err", j.error || "Xatolik");
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-2xl border px-4 py-3 text-xs font-bold shadow-2xl ${
            toast.type === "err"
              ? "border-red-500/50 bg-red-950 text-red-200"
              : "border-emerald-500/50 bg-emerald-950 text-emerald-200"
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Top User & Role Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-[#121216] p-4 sm:p-5">
        <div className="flex items-center gap-3.5">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-black text-black"
            style={{ backgroundColor: user.roleColor }}
          >
            {user.fullName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-black text-white">{user.fullName}</h1>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-extrabold text-black"
                style={{ backgroundColor: user.roleColor }}
              >
                {user.roleName}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                  dbConnected
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    : "border-amber-500/40 bg-amber-500/10 text-amber-300"
                }`}
              >
                {dbConnected
                  ? "Supabase PostgreSQL ✓ (Doimiy baza)"
                  : "Lokal rejim (Supabase kaliti kutilmoqda)"}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-zinc-400">
              Ruxsatlaringiz:{" "}
              {user.permissions
                .map((p) => ALL_PERMISSIONS.find((d) => d.key === p)?.labelUz)
                .filter(Boolean)
                .join(" • ")}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-200 transition hover:border-red-500/50 hover:text-red-300"
        >
          <LogOut className="h-3.5 w-3.5" />
          Chiqish / Boshqa rolga o‘tish
        </button>
      </div>

      {/* Simple Role-Filtered Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setTab("content")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
            tab === "content"
              ? "bg-yellow-400 text-black"
              : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
          }`}
        >
          <Film className="h-4 w-4" />
          Kontentlar ({items.length})
        </button>

        {can("roles.manage") && (
          <button
            type="button"
            onClick={() => setTab("roles")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === "roles"
                ? "bg-yellow-400 text-black"
                : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            <Shield className="h-4 w-4" />
            Rollar ({roles.length})
          </button>
        )}

        {can("users.manage") && (
          <button
            type="button"
            onClick={() => setTab("users")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === "users"
                ? "bg-yellow-400 text-black"
                : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            <Users className="h-4 w-4" />
            Xodimlar / Login ({users.length})
          </button>
        )}
      </div>

      {/* ==================== TAB 1: KONTENTLAR ==================== */}
      {tab === "content" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-[#121216] p-4">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Kontent qidirish..."
                  className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950 pl-9 pr-3 text-xs text-white outline-none focus:border-yellow-400/60"
                />
              </div>

              <select
                value={filterModule}
                onChange={(e) => setFilterModule(e.target.value as ModuleSlug)}
                className="h-10 rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs font-semibold text-zinc-200 outline-none"
              >
                {MODULES.map((m) => (
                  <option key={m.slug} value={m.slug} className="bg-zinc-900">
                    {m.labelUz}
                  </option>
                ))}
              </select>
            </div>

            {can("content.create") && (
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-4 py-2.5 text-xs font-extrabold text-black transition hover:bg-yellow-300"
              >
                <Plus className="h-4 w-4" />
                Yangi film / konsert qo‘shish
              </button>
            )}
          </div>

          {loadingData ? (
            <div className="py-12 text-center text-sm text-zinc-400">
              Yuklanmoqda...
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {visibleItems.map((item) => {
                const mod = getModuleConfig(item.module);
                const hasCustomVideo = item.hlsUrl.startsWith("/uploads/");
                const hasCustomPoster = item.posterUrl.startsWith("/uploads/");
                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800/90 bg-[#121216] p-3.5 transition hover:border-zinc-700"
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <img
                        src={item.posterUrl}
                        alt={item.title}
                        className="h-16 w-11 shrink-0 rounded-lg border border-zinc-800 object-cover"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/watch/${item.module}/${item.id}`}
                            className="truncate text-sm font-bold text-white hover:text-yellow-400"
                          >
                            {item.title}
                          </Link>
                          <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-bold text-zinc-300">
                            {mod.labelUz}
                          </span>
                          {hasCustomVideo && (
                            <span className="rounded bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                              Studio Video ✓
                            </span>
                          )}
                          {hasCustomPoster && (
                            <span className="rounded bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-300">
                              Custom Poster ✓
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-zinc-400">
                          {item.year} • {item.country} • {item.genreNames.join(", ")}
                        </p>
                      </div>
                    </div>

                    {/* Role-Scoped Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2">
                      {can("media.upload_video") && (
                        <button
                          type="button"
                          onClick={() => setVideoModalItem(item)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3 py-2 text-xs font-bold text-sky-300 transition hover:bg-sky-500/25"
                        >
                          <Video className="h-3.5 w-3.5" />
                          Video yuklash
                        </button>
                      )}

                      {can("media.upload_poster") && (
                        <button
                          type="button"
                          onClick={() => setPosterModalItem(item)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/40 bg-purple-500/15 px-3 py-2 text-xs font-bold text-purple-300 transition hover:bg-purple-500/25"
                        >
                          <ImagePlus className="h-3.5 w-3.5" />
                          Poster / Oblojka
                        </button>
                      )}

                      {can("content.edit_meta") && (
                        <button
                          type="button"
                          onClick={() => setEditModalItem(item)}
                          className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-zinc-500"
                        >
                          Tahrirlash
                        </button>
                      )}

                      <Link
                        href={`/watch/${item.module}/${item.id}`}
                        target="_blank"
                        title="Saytda ko‘rish"
                        className="flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-yellow-400"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>

                      {can("content.delete") && (
                        <button
                          type="button"
                          onClick={() => handleDeleteContent(item.id, item.title)}
                          title="O‘chirish"
                          className="flex h-8 w-8 items-center justify-center rounded-xl border border-red-500/30 bg-red-950/30 text-red-400 hover:bg-red-950"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: ROLLAR ==================== */}
      {tab === "roles" && can("roles.manage") && (
        <RolesManager
          roles={roles}
          onChange={(nextRoles) => setRoles(nextRoles)}
          showToast={showToast}
        />
      )}

      {/* ==================== TAB 3: XODIMLAR ==================== */}
      {tab === "users" && can("users.manage") && (
        <UsersManager
          users={users}
          roles={roles}
          currentUserId={user.id}
          onChange={(nextUsers) => setUsers(nextUsers)}
          showToast={showToast}
        />
      )}

      {/* ==================== MODALS ==================== */}
      {createOpen && (
        <CreateContentModal
          canUploadVideo={can("media.upload_video")}
          canUploadPoster={can("media.upload_poster")}
          onClose={() => setCreateOpen(false)}
          onCreated={(item) => {
            setItems((prev) => [item, ...prev]);
            setCreateOpen(false);
            showToast("ok", `"${item.title}" muvaffaqiyatli qo‘shildi!`);
          }}
          showToast={showToast}
        />
      )}

      {videoModalItem && (
        <MediaUploadModal
          item={videoModalItem}
          mode="video"
          onClose={() => setVideoModalItem(null)}
          onSaved={() => {
            setVideoModalItem(null);
            loadData(user);
            showToast("ok", "Video muvaffaqiyatli saqlandi!");
          }}
          showToast={showToast}
        />
      )}

      {posterModalItem && (
        <MediaUploadModal
          item={posterModalItem}
          mode="poster"
          onClose={() => setPosterModalItem(null)}
          onSaved={() => {
            setPosterModalItem(null);
            loadData(user);
            showToast("ok", "Poster / Oblojka muvaffaqiyatli yangilandi!");
          }}
          showToast={showToast}
        />
      )}

      {editModalItem && (
        <EditMetaModal
          item={editModalItem}
          onClose={() => setEditModalItem(null)}
          onSaved={() => {
            setEditModalItem(null);
            loadData(user);
            showToast("ok", "Ma’lumotlar yangilandi!");
          }}
          showToast={showToast}
        />
      )}
    </div>
  );
}

// =========================================================================
// ROLES MANAGER (Create custom roles like Montajor, Grafik Dizayner, etc.)
// =========================================================================
function RolesManager({
  roles,
  onChange,
  showToast,
}: {
  roles: StudioRole[];
  onChange: (roles: StudioRole[]) => void;
  showToast: (t: "ok" | "err", msg: string) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(ROLE_COLORS[1]);
  const [permissions, setPermissions] = useState<PermissionKey[]>([
    "content.view",
    "media.upload_poster",
  ]);
  const [saving, setSaving] = useState(false);

  const togglePerm = (p: PermissionKey) => {
    setPermissions((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, color, permissions }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast("err", json.error || "Xatolik");
      } else {
        onChange(json.roles);
        setName("");
        setDescription("");
        showToast("ok", `"${json.role.name}" roli yaratildi!`);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, roleName: string) => {
    if (!confirm(`"${roleName}" rolini o‘chirasizmi?`)) return;
    const res = await fetch(`/api/admin/roles?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok) {
      showToast("err", json.error || "O‘chirib bo‘lmadi");
    } else {
      onChange(json.roles);
      showToast("ok", "Rol o‘chirildi");
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      {/* Create New Custom Role */}
      <form
        onSubmit={handleCreate}
        className="lg:col-span-2 rounded-2xl border border-zinc-800 bg-[#121216] p-5 space-y-4 h-fit"
      >
        <h2 className="flex items-center gap-2 text-base font-black text-white">
          <Plus className="h-4 w-4 text-yellow-400" />
          Yangi rol yaratish
        </h2>

        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-300">
            Rol nomi
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Masalan: Grafik Dizayner, Subtitrchi..."
            required
            className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-sm text-white outline-none focus:border-yellow-400"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-300">
            Vazifasi (ixtiyoriy)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Nima ish qiladi?"
            className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-sm text-white outline-none focus:border-yellow-400"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
            Rang
          </label>
          <div className="flex gap-2">
            {ROLE_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`h-7 w-7 rounded-full transition ${
                  color === c ? "ring-2 ring-white ring-offset-2 ring-offset-zinc-900" : ""
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold text-zinc-300">
            Bu rolga ruxsatlar:
          </label>
          <div className="space-y-2">
            {ALL_PERMISSIONS.map((perm) => {
              const checked = permissions.includes(perm.key);
              return (
                <button
                  key={perm.key}
                  type="button"
                  onClick={() => togglePerm(perm.key)}
                  className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                    checked
                      ? "border-yellow-400/50 bg-yellow-400/10"
                      : "border-zinc-800 bg-zinc-950 hover:border-zinc-700"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      checked
                        ? "border-yellow-400 bg-yellow-400 text-black"
                        : "border-zinc-600"
                    }`}
                  >
                    {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span>
                    <span className="block text-xs font-bold text-white">
                      {perm.labelUz}
                    </span>
                    <span className="block text-[11px] text-zinc-400">
                      {perm.descUz}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="h-10 w-full rounded-xl bg-yellow-400 text-xs font-extrabold text-black transition hover:bg-yellow-300 disabled:opacity-50"
        >
          {saving ? "Saqlanmoqda..." : "Rol yaratish"}
        </button>
      </form>

      {/* Existing Roles List */}
      <div className="lg:col-span-3 space-y-3">
        {roles.map((r) => (
          <div
            key={r.id}
            className="rounded-2xl border border-zinc-800 bg-[#121216] p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: r.color }}
                  />
                  <h3 className="text-sm font-black text-white">{r.name}</h3>
                  {r.isSystem && (
                    <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-bold text-zinc-400">
                      Tizim roli
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-zinc-400">{r.description}</p>
              </div>
              {!r.isSystem && (
                <button
                  type="button"
                  onClick={() => handleDelete(r.id, r.name)}
                  className="rounded-lg border border-red-500/30 bg-red-950/30 p-1.5 text-red-400 hover:bg-red-950"
                  title="Rolni o‘chirish"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {r.permissions.map((pk) => (
                <span
                  key={pk}
                  className="rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-[11px] font-semibold text-zinc-300"
                >
                  {ALL_PERMISSIONS.find((d) => d.key === pk)?.labelUz || pk}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// =========================================================================
// USERS MANAGER (Assign Login, Password & Role to staff)
// =========================================================================
function UsersManager({
  users,
  roles,
  currentUserId,
  onChange,
  showToast,
}: {
  users: SafeStudioUser[];
  roles: StudioRole[];
  currentUserId: string;
  onChange: (users: SafeStudioUser[]) => void;
  showToast: (t: "ok" | "err", msg: string) => void;
}) {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [roleId, setRoleId] = useState(roles[1]?.id || roles[0]?.id || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!roleId && roles.length > 0) {
      setRoleId(roles[1]?.id || roles[0].id);
    }
  }, [roles, roleId]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, username, password, roleId }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast("err", json.error || "Xatolik");
      } else {
        onChange(json.users);
        showToast(
          "ok",
          `${json.user.fullName} uchun hisob ochildi (Login: ${json.user.username})`
        );
        setFullName("");
        setUsername("");
        setPassword("");
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePatch = async (
    id: string,
    payload: { roleId?: string; active?: boolean; newPassword?: string }
  ) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast("err", json.error || "Xatolik");
    } else {
      onChange(json.users);
      showToast("ok", "Xodim ma’lumoti yangilandi");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`"${name}" hisobini o‘chirasizmi?`)) return;
    const res = await fetch(`/api/admin/users?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok) {
      showToast("err", json.error || "Xatolik");
    } else {
      onChange(json.users);
      showToast("ok", "Xodim o‘chirildi");
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      {/* Create Staff Account */}
      <form
        onSubmit={handleCreate}
        className="lg:col-span-2 rounded-2xl border border-zinc-800 bg-[#121216] p-5 space-y-4 h-fit"
      >
        <h2 className="flex items-center gap-2 text-base font-black text-white">
          <UserPlus className="h-4 w-4 text-yellow-400" />
          Xodimga Login & Parol ochish
        </h2>

        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-300">
            Ism-familiya
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Masalan: Sardor Oblojkachi"
            required
            className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-sm text-white outline-none focus:border-yellow-400"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-300">
              Login
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="sardor"
              required
              className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-sm text-white outline-none focus:border-yellow-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-300">
              Parol
            </label>
            <input
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="123456"
              required
              className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-sm text-white outline-none focus:border-yellow-400"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-300">
            Rolni tanlang
          </label>
          <select
            value={roleId}
            onChange={(e) => setRoleId(e.target.value)}
            className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-sm font-semibold text-white outline-none focus:border-yellow-400"
          >
            {roles.map((r) => (
              <option key={r.id} value={r.id} className="bg-zinc-900">
                {r.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="h-10 w-full rounded-xl bg-yellow-400 text-xs font-extrabold text-black transition hover:bg-yellow-300 disabled:opacity-50"
        >
          {saving ? "Ochilmoqda..." : "Hisob ochish"}
        </button>
      </form>

      {/* Staff List */}
      <div className="lg:col-span-3 space-y-3">
        {users.map((u) => {
          const isMe = u.id === currentUserId;
          return (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-[#121216] p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">
                    {u.fullName}
                  </span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-extrabold text-black"
                    style={{ backgroundColor: u.roleColor }}
                  >
                    {u.roleName}
                  </span>
                  {!u.active && (
                    <span className="rounded bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-300">
                      Bloklangan
                    </span>
                  )}
                </div>
                <p className="mt-1 font-mono text-xs text-zinc-400">
                  Login: <span className="text-zinc-200">{u.username}</span>
                </p>
              </div>

              {!isMe && (
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={u.roleId}
                    onChange={(e) => handlePatch(u.id, { roleId: e.target.value })}
                    className="h-8 rounded-lg border border-zinc-700 bg-zinc-950 px-2 text-xs text-zinc-200"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id} className="bg-zinc-900">
                        {r.name}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => handlePatch(u.id, { active: !u.active })}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                      u.active
                        ? "border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-yellow-400/50"
                        : "border-emerald-500/40 bg-emerald-950/40 text-emerald-300"
                    }`}
                  >
                    {u.active ? "Bloklash" : "Faollashtirish"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const np = prompt(`${u.fullName} uchun yangi parol (min 4 belgi):`);
                      if (np && np.length >= 4) handlePatch(u.id, { newPassword: np });
                    }}
                    className="rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white"
                  >
                    Parol
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(u.id, u.fullName)}
                    className="rounded-lg border border-red-500/30 bg-red-950/30 p-1.5 text-red-400 hover:bg-red-950"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// =========================================================================
// MODAL: CREATE NEW CONTENT (with 1-click TMDB Autofill + Strict Module Guard)
// =========================================================================
function CreateContentModal({
  canUploadVideo,
  canUploadPoster,
  onClose,
  onCreated,
  showToast,
}: {
  canUploadVideo: boolean;
  canUploadPoster: boolean;
  onClose: () => void;
  onCreated: (item: CatalogItem) => void;
  showToast: (t: "ok" | "err", msg: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [module, setModule] = useState<Exclude<ModuleSlug, "all">>("movies");
  const [genreId, setGenreId] = useState("drama");
  const [year, setYear] = useState(2025);
  const [country, setCountry] = useState("O'zbekiston");
  const [provider, setProvider] = useState<ProviderSlug>("original");
  const [quality, setQuality] = useState<VideoQuality>("Full HD");
  const [posterUrl, setPosterUrl] = useState("");
  const [hlsUrl, setHlsUrl] = useState("");
  const [youtubeTrailerKey, setYoutubeTrailerKey] = useState("");
  const [saving, setSaving] = useState(false);

  // TMDB quick autofill
  const [tmdbQuery, setTmdbQuery] = useState("");
  const [tmdbResults, setTmdbResults] = useState<
    Array<{
      tmdbId: number;
      title: string;
      description: string;
      year: number;
      posterUrl: string;
    }>
  >([]);

  const moduleGenres = GENRES.filter((g) => g.modules.includes(module));

  useEffect(() => {
    if (!moduleGenres.some((g) => g.id === genreId)) {
      setGenreId(moduleGenres[0]?.id || "drama");
    }
  }, [module, genreId, moduleGenres]);

  const handleTmdbSearch = async () => {
    if (tmdbQuery.trim().length < 2) return;
    const type = module === "series" || module === "anime" ? "tv" : "movie";
    const res = await fetch(
      `/api/admin/tmdb-search?q=${encodeURIComponent(tmdbQuery)}&type=${type}`
    );
    if (res.ok) {
      const json = await res.json();
      setTmdbResults(json.results || []);
    }
  };

  const uploadFile = async (file: File, kind: "video" | "poster") => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", kind);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (!res.ok) {
      showToast("err", json.error || "Yuklashda xatolik");
      return null;
    }
    return json.url as string;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          module,
          genres: [genreId],
          year,
          country,
          provider,
          quality,
          posterUrl,
          hlsUrl,
          youtubeTrailerKey,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast("err", json.error || "Saqlashda xatolik");
      } else {
        onCreated(json.item);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-zinc-800 bg-[#121216] p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-white">Yangi kontent qo‘shish</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 1-Click TMDB Autofill */}
        <div className="mt-4 rounded-2xl border border-yellow-400/25 bg-yellow-400/5 p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-bold text-yellow-300">
            <Sparkles className="h-3.5 w-3.5" />
            TMDB’dan 1 klikda to‘ldirish (ixtiyoriy)
          </p>
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={tmdbQuery}
              onChange={(e) => setTmdbQuery(e.target.value)}
              placeholder="Film nomini yozing (masalan: Avatar)..."
              className="h-9 flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs text-white outline-none"
            />
            <button
              type="button"
              onClick={handleTmdbSearch}
              className="rounded-xl bg-yellow-400 px-3.5 text-xs font-bold text-black"
            >
              Qidirish
            </button>
          </div>
          {tmdbResults.length > 0 && (
            <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {tmdbResults.map((r) => (
                <button
                  key={r.tmdbId}
                  type="button"
                  onClick={() => {
                    setTitle(r.title);
                    setDescription(r.description);
                    setYear(r.year);
                    setPosterUrl(r.posterUrl);
                    setTmdbResults([]);
                  }}
                  className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 p-2 text-left text-xs hover:border-yellow-400/60"
                >
                  {r.posterUrl && (
                    <img
                      src={r.posterUrl}
                      alt=""
                      className="h-10 w-7 rounded object-cover"
                    />
                  )}
                  <span className="truncate font-semibold text-zinc-200">
                    {r.title} ({r.year})
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-300">
                Bo‘lim (Qat’iy modul)
              </label>
              <select
                value={module}
                onChange={(e) =>
                  setModule(e.target.value as Exclude<ModuleSlug, "all">)
                }
                className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs font-bold text-yellow-300"
              >
                {MODULES.filter((m) => m.slug !== "all").map((m) => (
                  <option key={m.slug} value={m.slug} className="bg-zinc-900 text-white">
                    {m.labelUz} (id:{m.moduleId})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-300">
                Janr (faqat shu modul janrlari)
              </label>
              <select
                value={genreId}
                onChange={(e) => setGenreId(e.target.value)}
                className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs text-white"
              >
                {moduleGenres.map((g) => (
                  <option key={g.id} value={g.id} className="bg-zinc-900">
                    {g.nameUz}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-300">
              Nomi
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Masalan: Yangi O‘zbek Filmi"
              className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-sm text-white outline-none focus:border-yellow-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-300">
              Tavsif
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Qisqacha syujet..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-xs text-white outline-none focus:border-yellow-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Yil</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="h-9 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Mamlakat</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="h-9 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Provayder</label>
              <select
                value={provider}
                onChange={(e) => setProvider(e.target.value as ProviderSlug)}
                className="h-9 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-2 text-xs text-white"
              >
                {PROVIDERS.map((p) => (
                  <option key={p.slug} value={p.slug} className="bg-zinc-900">
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Sifat</label>
              <select
                value={quality}
                onChange={(e) => setQuality(e.target.value as VideoQuality)}
                className="h-9 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-2 text-xs text-white"
              >
                <option value="4K UHD" className="bg-zinc-900">4K UHD</option>
                <option value="Full HD" className="bg-zinc-900">Full HD</option>
                <option value="HD" className="bg-zinc-900">HD</option>
              </select>
            </div>
          </div>

          {canUploadPoster && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-300">
                Poster (fayl yuklash yoki URL)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={posterUrl}
                  onChange={(e) => setPosterUrl(e.target.value)}
                  placeholder="https://... yoki o‘ngdan fayl tanlang"
                  className="h-9 flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs text-white"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-purple-500/40 bg-purple-500/15 px-3 text-xs font-bold text-purple-300">
                  <Upload className="h-3.5 w-3.5" />
                  Rasm
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await uploadFile(f, "poster");
                      if (url) setPosterUrl(url);
                    }}
                  />
                </label>
              </div>
            </div>
          )}

          {canUploadVideo && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-300">
                  Video (MP4/WebM yuklash yoki .m3u8 URL)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={hlsUrl}
                    onChange={(e) => setHlsUrl(e.target.value)}
                    placeholder="/uploads/... yoki https://...m3u8"
                    className="h-9 flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs text-white"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3 text-xs font-bold text-sky-300">
                    <Upload className="h-3.5 w-3.5" />
                    MP4
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await uploadFile(f, "video");
                        if (url) setHlsUrl(url);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-300">
                  YouTube havola yoki ID (ixtiyoriy)
                </label>
                <input
                  type="text"
                  value={youtubeTrailerKey}
                  onChange={(e) => setYoutubeTrailerKey(e.target.value)}
                  placeholder="https://youtu.be/... yoki ID"
                  className="h-9 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs text-white"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-700 px-4 py-2 text-xs font-semibold text-zinc-300"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-yellow-400 px-5 py-2 text-xs font-extrabold text-black hover:bg-yellow-300 disabled:opacity-50"
            >
              {saving ? "Saqlanmoqda..." : "Saytga joylash"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// =========================================================================
// MODAL: VIDEO UPLOAD (Montajor) / POSTER UPLOAD (Oblojkachi)
// =========================================================================
function MediaUploadModal({
  item,
  mode,
  onClose,
  onSaved,
  showToast,
}: {
  item: CatalogItem;
  mode: "video" | "poster";
  onClose: () => void;
  onSaved: () => void;
  showToast: (t: "ok" | "err", msg: string) => void;
}) {
  const [hlsUrl, setHlsUrl] = useState(item.hlsUrl);
  const [trailer, setTrailer] = useState(item.youtubeTrailerKey || "");
  const [posterUrl, setPosterUrl] = useState(item.posterUrl);
  const [backdropUrl, setBackdropUrl] = useState(item.backdropUrl);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleFileUpload = async (
    file: File,
    kind: "video" | "poster" | "backdrop"
  ) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", kind);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        showToast("err", json.error || "Fayl yuklashda xatolik");
      } else {
        if (kind === "video") setHlsUrl(json.url);
        if (kind === "poster") setPosterUrl(json.url);
        if (kind === "backdrop") setBackdropUrl(json.url);
        showToast("ok", `Yuklandi: ${json.name}`);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload =
        mode === "video"
          ? { id: item.id, hlsUrl, youtubeTrailerKey: trailer }
          : { id: item.id, posterUrl, backdropUrl };
      const res = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast("err", json.error || "Saqlashda xatolik");
      } else {
        onSaved();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSave}
        className="w-full max-w-lg rounded-3xl border border-zinc-800 bg-[#121216] p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-black text-white">
              {mode === "video"
                ? "Video yuklash (Montajor)"
                : "Poster / Oblojka yuklash (Dizayner)"}
            </h2>
            <p className="text-xs text-zinc-400">{item.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {mode === "video" ? (
          <div className="space-y-3">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sky-500/40 bg-sky-500/5 p-6 text-center transition hover:border-sky-400">
              <Upload className="h-7 w-7 text-sky-400" />
              <span className="mt-2 text-xs font-bold text-white">
                {uploading
                  ? "Video yuklanmoqda..."
                  : "Kompyuterdan MP4 / WebM video tanlang"}
              </span>
              <span className="mt-0.5 text-[11px] text-zinc-400">
                Yuklangan video darhol pleyerda to‘g‘ridan-to‘g‘ri ijro etiladi
              </span>
              <input
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileUpload(f, "video");
                }}
              />
            </label>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-300">
                Yoki HLS (.m3u8) / Video manzili
              </label>
              <input
                type="text"
                value={hlsUrl}
                onChange={(e) => setHlsUrl(e.target.value)}
                className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-300">
                YouTube havola yoki ID (ixtiyoriy)
              </label>
              <input
                type="text"
                value={trailer}
                onChange={(e) => setTrailer(e.target.value)}
                placeholder="https://youtu.be/... yoki ID"
                className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs text-white"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <img
                src={posterUrl}
                alt="Poster preview"
                className="h-28 w-20 rounded-xl border border-zinc-800 object-cover"
              />
              <div className="flex-1 space-y-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-purple-500/40 bg-purple-500/15 px-3.5 py-2 text-xs font-bold text-purple-300 hover:bg-purple-500/25">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "Yuklanmoqda..." : "Vertikal Poster (2:3) yuklash"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileUpload(f, "poster");
                    }}
                  />
                </label>
                <input
                  type="text"
                  value={posterUrl}
                  onChange={(e) => setPosterUrl(e.target.value)}
                  className="h-9 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs text-white"
                />
              </div>
            </div>

            <div className="space-y-2 border-t border-zinc-800 pt-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-bold text-zinc-200 hover:border-purple-400/50">
                <Upload className="h-3.5 w-3.5" />
                Gorizontal Banner / Oblojka (16:9) yuklash
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileUpload(f, "backdrop");
                  }}
                />
              </label>
              <input
                type="text"
                value={backdropUrl}
                onChange={(e) => setBackdropUrl(e.target.value)}
                className="h-9 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs text-white"
              />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-zinc-700 px-4 py-2 text-xs font-semibold text-zinc-300"
          >
            Bekor qilish
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="rounded-xl bg-yellow-400 px-5 py-2 text-xs font-extrabold text-black hover:bg-yellow-300 disabled:opacity-50"
          >
            {saving ? "Saqlanmoqda..." : "Saqlash"}
          </button>
        </div>
      </form>
    </div>
  );
}

// =========================================================================
// MODAL: EDIT METADATA (Title & Description)
// =========================================================================
function EditMetaModal({
  item,
  onClose,
  onSaved,
  showToast,
}: {
  item: CatalogItem;
  onClose: () => void;
  onSaved: () => void;
  showToast: (t: "ok" | "err", msg: string) => void;
}) {
  const [title, setTitle] = useState(item.title);
  const [description, setDescription] = useState(item.description);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, title, description }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast("err", json.error || "Xatolik");
      } else {
        onSaved();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSave}
        className="w-full max-w-lg rounded-3xl border border-zinc-800 bg-[#121216] p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black text-white">Ma’lumotlarni tahrirlash</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-300">
            Nomi
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-sm text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-300">
            Tavsif
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-xs text-white"
          />
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-zinc-700 px-4 py-2 text-xs font-semibold text-zinc-300"
          >
            Bekor qilish
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-yellow-400 px-5 py-2 text-xs font-extrabold text-black"
          >
            {saving ? "Saqlanmoqda..." : "Saqlash"}
          </button>
        </div>
      </form>
    </div>
  );
}
