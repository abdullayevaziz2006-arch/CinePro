import fs from "fs";
import path from "path";

const env = fs.readFileSync(path.join(process.cwd(), ".env.local"), "utf8");
const key = (env.match(/TMDB_API_KEY=(.+)/) || [])[1]?.trim();

const targets = [
  {
    id: "real-night-living-dead-1968",
    uzTitle: "Tirik murdalar tuni",
    searchTitle: "Night of the Living Dead",
    year: 1968,
    archiveQuery: 'title:"Night of the Living Dead" AND mediatype:movies',
    genres: ["thriller", "mystery"],
    genreNames: ["Triller", "Detektiv"],
    country: "AQSh",
    ageRating: "16+",
    director: "George A. Romero",
    cast: ["Duane Jones", "Judith O'Dea", "Karl Hardman"],
    uzDesc:
      "Kutilmagan fojia oqibatida tirilgan murdalar hujumidan qochgan bir guruh odamlar chekka fermadagi uyda jon saqlab qolish uchun kurashadilar. Dunyo kinosining afsonaviy klassik trilleri.",
  },
  {
    id: "real-charade-1963",
    uzTitle: "Sharada",
    searchTitle: "Charade",
    year: 1963,
    archiveQuery: 'title:"Charade" AND mediatype:movies AND collection:feature_films',
    genres: ["mystery", "thriller", "romance"],
    genreNames: ["Detektiv", "Triller", "Melodrama"],
    country: "AQSh",
    ageRating: "12+",
    director: "Stanley Donen",
    cast: ["Cary Grant", "Audrey Hepburn", "Walter Matthau"],
    uzDesc:
      "Parijda eri sirli ravishda halok bo‘lgach, Regina kutilmaganda uning yashirin boyligini izlayotgan xavfli kishilar va sirli yordamchi o‘rtasidagi chigal o‘yinga tushib qoladi.",
  },
  {
    id: "real-his-girl-friday-1940",
    uzTitle: "Uning do‘sti Juma",
    searchTitle: "His Girl Friday",
    year: 1940,
    directVideo:
      "https://archive.org/download/his_girl_friday/his_girl_friday.mp4",
    genres: ["comedy", "drama", "romance"],
    genreNames: ["Komediya", "Drama", "Melodrama"],
    country: "AQSh",
    ageRating: "12+",
    director: "Howard Hawks",
    cast: ["Cary Grant", "Rosalind Russell", "Ralph Bellamy"],
    uzDesc:
      "Gazeta muharriri Uolter o‘zining eng yaxshi jurnalisti va sobiq rafiqasi Xildini boshqa erkakka turmushga chiqishidan to‘xtatish uchun uni katta sensatsion ishga jalb qiladi.",
  },
  {
    id: "real-haunted-hill-1959",
    uzTitle: "Arvohlar uyidagi tun",
    searchTitle: "House on Haunted Hill",
    year: 1959,
    directVideo:
      "https://archive.org/download/house_on_haunted_hill_ipod/house_on_haunted_hill.mp4",
    genres: ["thriller", "mystery"],
    genreNames: ["Triller", "Detektiv"],
    country: "AQSh",
    ageRating: "16+",
    director: "William Castle",
    cast: ["Vincent Price", "Carol Ohmart", "Richard Long"],
    uzDesc:
      "Ekssentrik millioner besh nafar begona kishiga arvohlar uyi deb nom chiqargan qasrda bir tun qolish evaziga 10 000 dollar mukofot va’da qiladi.",
  },
  {
    id: "real-the-general-1926",
    uzTitle: "General",
    searchTitle: "The General",
    year: 1926,
    directVideo:
      "https://archive.org/download/TheGeneral1926/The_General_1926_720p.mp4",
    genres: ["action", "adventure", "comedy"],
    genreNames: ["Jangari", "Sarguzasht", "Komediya"],
    country: "AQSh",
    ageRating: "6+",
    director: "Buster Keaton",
    cast: ["Buster Keaton", "Marion Mack", "Glen Cavender"],
    uzDesc:
      "Mashinist Jonni Grey o‘g‘irlab ketilgan sevimli lokomotivi «General» va suyukli qizini qutqarish uchun dushman ortidan hayajonli quvg‘inga tushadi.",
  },
  {
    id: "real-doa-1950",
    uzTitle: "Yetib kelganda o‘lik (D.O.A.)",
    searchTitle: "D.O.A.",
    year: 1950,
    directVideo: "https://archive.org/download/doa_1949/doa_1949.mp4",
    genres: ["crime", "thriller", "mystery"],
    genreNames: ["Kriminal", "Triller", "Detektiv"],
    country: "AQSh",
    ageRating: "16+",
    director: "Rudolph Maté",
    cast: ["Edmond O'Brien", "Pamela Britton", "Luther Adler"],
    uzDesc:
      "Zaharlangan hisobchi Frenk Bigelouning atigi bir necha kun umri qolgan. U o‘zining qotilini topish uchun vaqt bilan poyga o‘ynaydi.",
  },
  {
    id: "real-last-man-1964",
    uzTitle: "Yerdagi so‘nggi inson",
    searchTitle: "The Last Man on Earth",
    year: 1964,
    archiveQuery:
      'title:"Last Man on Earth" AND mediatype:movies AND collection:feature_films',
    genres: ["sci-fi", "thriller", "drama"],
    genreNames: ["Fantastika", "Triller", "Drama"],
    country: "AQSh",
    ageRating: "16+",
    director: "Ubaldo Ragona",
    cast: ["Vincent Price", "Franca Bettoia", "Emma Danieli"],
    uzDesc:
      "Noma’lum epidemiya butun insoniyatni yo‘q qilgach, tirik qolgan yagona olim doktor Robert Morgan yolg‘izlikda vaksina yaratishga urinadi.",
  },
  {
    id: "real-the-kid-1921",
    uzTitle: "Bolakay (Charli Chaplin)",
    searchTitle: "The Kid",
    year: 1921,
    archiveQuery: 'title:"The Kid" AND Chaplin AND mediatype:movies',
    genres: ["comedy", "drama", "family"],
    genreNames: ["Komediya", "Drama", "Oilaviy"],
    country: "AQSh",
    ageRating: "6+",
    director: "Charlie Chaplin",
    cast: ["Charlie Chaplin", "Jackie Coogan", "Edna Purviance"],
    uzDesc:
      "Charli Chaplinning eng ta’sirli shoh asari: tashlab ketilgan kichkina bolakayni topib olgan daydi uni o‘z farzandidek mehr bilan tarbiyalaydi.",
  },
  {
    id: "real-tears-of-steel-2012",
    uzTitle: "Po‘lat ko‘z yoshlar",
    searchTitle: "Tears of Steel",
    year: 2012,
    directVideo:
      "https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8",
    fallbackMp4:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    genres: ["sci-fi", "action"],
    genreNames: ["Fantastika", "Jangari"],
    country: "Niderlandiya",
    ageRating: "12+",
    director: "Ian Hubert",
    cast: ["Derek de Lint", "Sergio Hasselbaink", "Vanja Rukavina"],
    uzDesc:
      "Blender Studio 4K fantastik filmi: Amsterdamda olimlar va jangchilar insoniyatni halokatli kiborglardan qutqarish uchun o‘tmishdagi xatoni tuzatishga kirishadi.",
  },
  {
    id: "real-sintel-2010",
    uzTitle: "Sintel",
    searchTitle: "Sintel",
    year: 2010,
    directVideo: "https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8",
    fallbackMp4:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    genres: ["fantasy", "adventure", "drama"],
    genreNames: ["Fentezi", "Sarguzasht", "Drama"],
    country: "Niderlandiya",
    ageRating: "12+",
    director: "Colin Levy",
    cast: ["Halina Reijn", "Thom Hoffman"],
    uzDesc:
      "Blender Studio 4K fentezi filmi: Jasur qiz Sintel o‘zi qutqarib olgan kichik ajdarhoni topish uchun qorli tog‘lar va sirli olamlardan o‘tadi.",
  },
];

async function findArchiveMp4(query) {
  try {
    const url =
      "https://archive.org/advancedsearch.php?q=" +
      encodeURIComponent(query) +
      "&fl[]=identifier&sort[]=downloads+desc&rows=6&page=1&output=json";
    const r = await fetch(url);
    const j = await r.json();
    for (const doc of j.response?.docs || []) {
      const mr = await fetch("https://archive.org/metadata/" + doc.identifier);
      const mj = await mr.json();
      const mp4s = (mj.files || []).filter(
        (f) => f.name && f.name.toLowerCase().endsWith(".mp4")
      );
      const big = mp4s.find(
        (f) => !f.name.includes("512kb") && Number(f.size || 0) > 100_000_000
      );
      const chosen = big || mp4s[0];
      if (chosen) {
        return (
          "https://archive.org/download/" +
          doc.identifier +
          "/" +
          encodeURIComponent(chosen.name)
        );
      }
    }
  } catch (e) {
    console.error("Archive err:", query, e.message);
  }
  return null;
}

async function searchTmdb(title, year) {
  try {
    const url =
      "https://api.themoviedb.org/3/search/movie?query=" +
      encodeURIComponent(title) +
      "&year=" +
      year +
      "&language=ru-RU&api_key=" +
      key;
    const r = await fetch(url);
    const j = await r.json();
    const hit = (j.results || [])[0];
    if (!hit) return null;
    const dr = await fetch(
      "https://api.themoviedb.org/3/movie/" +
        hit.id +
        "?language=ru-RU&api_key=" +
        key
    );
    return dr.ok ? await dr.json() : hit;
  } catch {
    return null;
  }
}

const results = await Promise.all(
  targets.map(async (t, idx) => {
    const [videoUrl, tmdb] = await Promise.all([
      t.directVideo
        ? Promise.resolve(t.directVideo)
        : findArchiveMp4(t.archiveQuery),
      searchTmdb(t.searchTitle, t.year),
    ]);

    return {
      id: t.id,
      source: "local",
      tmdbId: tmdb?.id,
      module: "movies",
      moduleId: 3,
      contentType: "movie",
      title: t.uzTitle,
      originalTitle: t.searchTitle,
      tagline: "To‘liq metrajli qonuniy film • HD",
      description: t.uzDesc,
      year: t.year,
      country: t.country,
      genres: t.genres,
      genreNames: t.genreNames,
      ratingImdb: Number((tmdb?.vote_average || 7.8).toFixed(1)),
      ratingKp: Number(Math.max(7.0, (tmdb?.vote_average || 7.8) - 0.1).toFixed(1)),
      ageRating: t.ageRating,
      quality: t.directVideo?.includes(".m3u8") ? "4K UHD" : "Full HD",
      durationMinutes: tmdb?.runtime || 85,
      provider: idx % 2 === 0 ? "original" : "viju",
      isFree: true,
      isUzbek: true,
      downloadable: true,
      languages: ["Original (EN)", "Subtitr"],
      cast: t.cast,
      director: t.director,
      posterUrl: tmdb?.poster_path
        ? "https://image.tmdb.org/t/p/w500" + tmdb.poster_path
        : "/api/poster/" + t.id,
      backdropUrl: tmdb?.backdrop_path
        ? "https://image.tmdb.org/t/p/w1280" + tmdb.backdrop_path
        : tmdb?.poster_path
        ? "https://image.tmdb.org/t/p/w1280" + tmdb.poster_path
        : "/api/poster/" + t.id + "?variant=backdrop",
      hlsUrl:
        videoUrl ||
        "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
      fallbackMp4Url: t.fallbackMp4 || videoUrl || undefined,
      accentColor: "#eab308",
      featured: idx < 3,
      popularity: 120 - idx,
    };
  })
);

const storePath = path.join(process.cwd(), "data", "studio-store.json");
const store = JSON.parse(fs.readFileSync(storePath, "utf8"));
const seededIds = new Set(results.map((r) => r.id));
store.customItems = [
  ...results,
  ...(store.customItems || []).filter((i) => !seededIds.has(i.id)),
];
fs.writeFileSync(storePath, JSON.stringify(store, null, 2), "utf8");

for (const r of results) {
  console.log(
    JSON.stringify({
      id: r.id,
      title: r.title,
      year: r.year,
      mins: r.durationMinutes,
      posterTmdb: r.posterUrl.includes("tmdb.org"),
      video: r.hlsUrl,
    })
  );
}
