const ids = new Set([
  "lCQmbZaLYC8",
  "XF3eJpPJt9M",
  "bnX6-P85bxg",
  "mQYjGFcx1aA",
  "t4qj2bcGi9k",
  "5pE32p3YWRc",
  "9uyj3AXmIZ4",
  "FTgA3VEEXq4",
  "cBCfkRPrTig",
  "VPOOnOPB3VU",
  "vQ90MVsabQ0",
  "fCeTLLRi3YU",
  "PWxacyWB2Yc",
  "RxncEGIf-Mg",
  "LdpfFbvg0RE",
]);

// Also scan @UzbekkinoHD homepage + popular search on channel
const homeHtml = await (
  await fetch("https://www.youtube.com/@UzbekkinoHD", {
    headers: { "User-Agent": "Mozilla/5.0" },
  })
).text();
for (const m of homeHtml.matchAll(/"videoId":"([A-Za-z0-9_-]{11})"/g)) {
  ids.add(m[1]);
}

console.log("Checking", ids.size, "videos...");
const good = [];

for (const id of ids) {
  try {
    const tr = await fetch(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`, {
      method: "HEAD",
    });
    const bytes = Number(tr.headers.get("content-length") || 0);
    const wh = await (
      await fetch(`https://www.youtube.com/watch?v=${id}`, {
        headers: { "User-Agent": "Mozilla/5.0" },
      })
    ).text();
    const status = (wh.match(/"playabilityStatus":\{"status":"([^"]+)"/) || [])[1];
    const reason = (wh.match(/"playabilityStatus":\{[^}]{0,300}"reason":"([^"]+)"/) || [])[1];
    const embed = wh.includes('"playableInEmbed":true');
    const title = (wh.match(/<title>(.*?) - YouTube<\/title>/) || [])[1]
      ?.replace(/&amp;/g, "&")
      .replace(/&#39;/g, "'")
      .replace(/&quot;/g, '"');
    const lenSec = Number((wh.match(/"lengthSeconds":"(\d+)"/) || [])[1] || 0);
    console.log(
      JSON.stringify({ id, thumbStatus: tr.status, bytes, status, embed, mins: Math.round(lenSec / 60), reason, title })
    );
    if (tr.status === 200 && bytes > 5000 && status === "OK" && embed && lenSec > 1800) {
      good.push({ id, bytes, mins: Math.round(lenSec / 60), title });
    }
  } catch (e) {
    console.log("ERR:", id, e.message);
  }
}

console.log("\n=== VERIFIED WORKING EMBEDDABLE FULL FILMS (" + good.length + ") ===");
console.log(JSON.stringify(good, null, 2));
