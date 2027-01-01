const html = await (
  await fetch("https://www.youtube.com/@UzbekkinoHD", {
    headers: { "User-Agent": "Mozilla/5.0" },
  })
).text();

const seen = new Set();
const candidates = [];

// Extract videoId + nearby title from ytInitialData JSON on @UzbekkinoHD home page
const re = /"videoId":"([A-Za-z0-9_-]{11})"[\s\S]{0,600}?"text":"([^"\\]{4,140})"/g;
for (const m of html.matchAll(re)) {
  const vid = m[1];
  const title = m[2];
  if (seen.has(vid)) continue;
  if (/treyler|trailer|short/i.test(title)) continue;
  seen.add(vid);
  candidates.push({ vid, title });
}

// Also grab RSS feed entries from @UzbekkinoHD
const cid = "UCoZFpq-IbJ70KUzoorS09wQ";
const xml = await (
  await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${cid}`)
).text();
for (const e of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
  const body = e[1];
  const vid = (body.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1];
  const title = (body.match(/<title>([^<]+)<\/title>/) || [])[1]
    ?.replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'");
  if (!vid || !title || seen.has(vid) || /treyler|trailer/i.test(title)) continue;
  seen.add(vid);
  candidates.push({ vid, title });
}

const verified = [];
for (const c of candidates.slice(0, 30)) {
  try {
    const r = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${c.vid}&format=json`
    );
    if (!r.ok) continue;
    const j = await r.json();
    if (j.author_name !== "Uzbekkino") continue;
    verified.push({
      vid: c.vid,
      title: j.title,
      author: j.author_name,
      thumb: `https://i.ytimg.com/vi/${c.vid}/hqdefault.jpg`,
    });
  } catch {
    // skip
  }
}

console.log(JSON.stringify(verified, null, 2));
