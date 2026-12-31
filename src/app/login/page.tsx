"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Film, Lock, Mail } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Kirishda xatolik yuz berdi");
      } else {
        window.dispatchEvent(new Event("cinepro-viewer-changed"));
        router.push("/");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-3xl border border-zinc-800 bg-[#121216] p-7 shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-yellow-400 text-black shadow-lg shadow-yellow-400/20">
            <Film className="h-5 w-5" strokeWidth={2.5} />
          </span>
          <div>
            <h1 className="text-xl font-black text-white">Hisobga kirish</h1>
            <p className="text-xs text-zinc-400">
              Filmlarni saqlash va kelgan joyidan tomosha qilish uchun
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/40 bg-red-950/40 px-3.5 py-2.5 text-xs font-semibold text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
              Email manzil
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sizning@email.uz"
                className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 pl-10 pr-3.5 text-sm text-white outline-none focus:border-yellow-400"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
              Parol
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 pl-10 pr-3.5 text-sm text-white outline-none focus:border-yellow-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 text-sm font-extrabold text-black transition hover:bg-yellow-300 disabled:opacity-50"
          >
            {loading ? "Kirilmoqda..." : "Kirish"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-zinc-400">
          Hali hisobingiz yo‘qmi?{" "}
          <Link
            href="/signup"
            className="font-bold text-yellow-400 hover:underline"
          >
            Ro‘yxatdan o‘ting
          </Link>
        </p>
      </div>
    </div>
  );
}
