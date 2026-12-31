# CinePro — Zamonaviy Onlayn Kinoteatr Platformasi

Next.js App Router, TypeScript, Tailwind CSS, qat’iy modul izolyatsiyasiga ega filtr API, adaptive HLS/MP4 pleyer, TMDB Live integratsiyasi va rollarga ajratilgan (RBAC) Studio Admin Panel.

## Asosiy imkoniyatlar
- **Qat’iy Filtr Arxitekturasi (`/movies/[module]`):** `Filmlar` (`module_id=3`), `Seriallar` (`4`), `Multfilmlar` (`5`), `Uz Video` (`6`), `Anime` (`7`) va `Konsertlar` (`8`) to‘liq ajratilgan. `Filmlar` bo‘limiga konsert yoki TV-shoular hech qachon aralashmaydi.
- **10 ta haqiqiy to‘liq film + TMDB Live katalog:** Qonuniy to‘liq metrajli filmlar va TMDB’dan jonli yuklanuvchi filmlar, seriallar, multfilmlar, animelar va rasmiy treylerlar.
- **Rollarga ajratilgan Studio Admin Panel (`/admin`):**
  - Maxsus rollar yaratish (*Montajor*, *Poster / Oblojkachi*, *Grafik Dizayner*, *Kontent Menejer* va b.)
  - Har bir xodimga alohida Login va Parol ajratish
  - Har bir rol faqat o‘ziga ruxsat berilgan tugma va bo‘limlarni ko‘radi
- **Texnik Audit sahifasi (`/audit`):** Katalog filtrlash muammolari tahlili va yechimi.

## Vercel’ga joylashtirish (Deploy)
1. Ushbu repozitoriyni **Vercel** ga import qiling (`Framework Preset: Next.js`).
2. **Environment Variables** bo‘limiga quyidagilarni qo‘shing:
   - `TMDB_API_KEY` — TMDB API v3 kalitingiz
   - `TMDB_LANGUAGE` — `ru-RU`
   - `ADMIN_SESSION_SECRET` — istalgan uzun maxfiy satr
3. **Deploy** tugmasini bosing — Frontend va barcha `/api/*` Backend marshrutlari avtomatik ishga tushadi.

## Standart demo kirish ma’lumotlari (`/admin`)
- **Super Admin:** `admin` / `admin123`
- **Montajor (faqat video):** `montajor` / `123456`
- **Poster / Oblojkachi (faqat rasm):** `dizayner` / `123456`
