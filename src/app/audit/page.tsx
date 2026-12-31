import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Code2,
  Database,
  Layers,
  ShieldCheck,
} from "lucide-react";

export default function AuditPage() {
  const comparisons = [
    {
      area: "«Filmlar» (module_id=3) filtri",
      cinerama:
        "GET /v2/web/search?module_id=3 so‘rovi module_id=6 (Uz Video / RizaNova konsertlari) elementlarini ham qaytarib yuboradi. Konsert va qo‘shiqlar yo‘qolmaydi.",
      solution:
        "Qat’iy ikki darajali filtr: WHERE module_id = $1 AND content_type = ANY($2). Filmlar bo‘limida 0 ta konsert, faqat badiiy filmlar (shu jumladan o‘zbek filmlari).",
    },
    {
      area: "«Janrlar» ro‘yxati konteksti",
      cinerama:
        "Filmlar ichida «Konsert» (id=16), «TV-shou», «Podkast» kabi kino bo‘lmagan janrlar ham ochiq qolgan.",
      solution:
        "Har bir modul o‘zining kontekstual janrlarini qaytaradi: Filmlarda faqat kino janrlari; Konsertlarda esa Konsert / Jonli ijro / Estrada.",
    },
    {
      area: "Bo‘sh qolayotgan bo‘limlar va provayderlar",
      cinerama:
        "Seriallar (module_id=4), Multfilmlar (5), Anime (7) hamda Wink / START / viju provayderlari 0 ta natija qaytarib foydalanuvchini boshi berk ko‘chaga olib kiradi.",
      solution:
        "Facet hisoblagichlari (har bir tab va provayderda aniq soni ko‘rinadi), zaxira keshlash va bo‘sh bo‘limlarni oldindan boshqarish.",
    },
    {
      area: "URL va Breadcrumb izchilligi",
      cinerama:
        "Filmlar bo‘limidan ochilgan element /uz/watch/6/... (Uz Video) manziliga o‘tib ketadi, sahifada esa «2023 yilgi film» degan umumiy shablon chiqadi.",
      solution:
        "Har bir kontent o‘zining haqiqiy modul marshrutida (/watch/[module]/[id]) ochiladi, breadcrumb va o‘xshash tavsiyalar qat’iy shu modulda qoladi.",
    },
  ];

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 space-y-10">
      {/* Header */}
      <div className="rounded-3xl border border-zinc-800 bg-gradient-to-br from-[#121216] via-[#121216] to-emerald-950/30 p-6 sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-300">
          <ShieldCheck className="h-4 w-4" />
          Texnik Audit & Arxitektura Taklifi
        </div>
        <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl">
          Onlayn Kinoteatr Filtr Tizimi Auditi va Yechimi
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-base">
          Ushbu sahifa <span className="font-semibold text-white">cinerama.uz</span>{" "}
          katalogining filtr qismida aniqlangan real texnik muammolarni hamda
          ularni <span className="font-semibold text-yellow-400">CinePro</span>{" "}
          demo platformasida qanday toza arxitektura bilan hal qilinganini
          ko‘rsatib beradi.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/movies/all"
            className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-2.5 text-sm font-extrabold text-black transition hover:bg-yellow-300"
          >
            1. Hammasi bo‘limini ochish
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/movies/movies"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-bold text-white transition hover:border-yellow-400/60"
          >
            2. Filmlar (konsertsiz) ni tekshirish
          </Link>
          <Link
            href="/movies/concerts"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-bold text-white transition hover:border-yellow-400/60"
          >
            3. Alohida Konsertlar moduli
          </Link>
        </div>
      </div>

      {/* Comparison Cards */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-xl font-black text-white">
          <Layers className="h-5 w-5 text-yellow-400" />
          Aniqlangan muammolar va yechimlar
        </h2>

        <div className="grid grid-cols-1 gap-4">
          {comparisons.map((row) => (
            <div
              key={row.area}
              className="rounded-2xl border border-zinc-800 bg-[#121216] p-5"
            >
              <h3 className="text-base font-bold text-white">{row.area}</h3>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-red-500/25 bg-red-950/15 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-red-400">
                    <AlertTriangle className="h-4 w-4" />
                    Hozirgi muammo (cinerama.uz)
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                    {row.cinerama}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    Taklif etilgan yechim (CinePro)
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-200">
                    {row.solution}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recommended Backend Query Architecture */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-800 bg-[#121216] p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-yellow-400">
            <Database className="h-4 w-4" />
            Tavsiya etiladigan SQL / Search Index cheklovi
          </h3>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-300">
{`-- Filmlar (module_id = 3) so'rovida qat'iy izolyatsiya:
SELECT c.*
FROM content_items c
WHERE c.is_active = TRUE
  AND c.module_id = :module_id        -- 3 = Filmlar
  AND c.content_type = 'movie'        -- Konsert/Show kirmaydi
  AND NOT EXISTS (
    SELECT 1 FROM content_genres cg
    WHERE cg.content_id = c.id
      AND cg.genre_id IN (16 /* Konsert */)
  )
ORDER BY c.popularity DESC
LIMIT :limit OFFSET :offset;`}
          </pre>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-[#121216] p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-400">
            <Code2 className="h-4 w-4" />
            TMDB API ulash holati
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300">
            Loyiha <code className="text-yellow-300">TMDB API v3 / v4</code> bilan
            to‘liq integratsiyaga tayyor. <code className="text-emerald-300">.env.local</code>{" "}
            fayliga <code className="text-zinc-100">TMDB_READ_ACCESS_TOKEN</code>{" "}
            yoki <code className="text-zinc-100">TMDB_API_KEY</code> kiritilishi
            bilanoq xalqaro filmlar, seriallar, multfilmlar va animelar jonli
            yuklanadi, o‘zbek filmlari va konsertlar esa o‘z modullarida qat’iy
            ajralgan holda ishlayveradi.
          </p>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-zinc-950 p-4 font-mono text-xs text-emerald-300">
{`# .env.local
TMDB_READ_ACCESS_TOKEN=eyJhbGciOi...
TMDB_LANGUAGE=ru-RU`}
          </pre>
        </div>
      </section>
    </div>
  );
}
