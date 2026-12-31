import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdminUser } from "@/lib/admin-auth";
import { hasPermission } from "@/lib/studio-store";

const IS_SERVERLESS = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);

export async function POST(request: NextRequest) {
  const user = await getCurrentAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Kirish talab qilinadi" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const kind = String(formData.get("kind") || "poster");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Fayl tanlanmagan" }, { status: 400 });
  }

  if (kind === "video") {
    if (!hasPermission(user, "media.upload_video")) {
      return NextResponse.json(
        { error: "Video yuklashga ruxsatingiz yo‘q" },
        { status: 403 }
      );
    }
    if (IS_SERVERLESS) {
      return NextResponse.json(
        {
          error:
            "Vercel serverless muhitida katta MP4 fayl to‘g‘ridan-to‘g‘ri diskka yozilmaydi. Pastdagi maydonga tayyor .m3u8 / .mp4 (Cloudflare R2, CDN yoki Archive.org) havolasini kiriting.",
        },
        { status: 400 }
      );
    }
  } else {
    if (!hasPermission(user, "media.upload_poster")) {
      return NextResponse.json(
        { error: "Poster / oblojka yuklashga ruxsatingiz yo‘q" },
        { status: 403 }
      );
    }
  }

  const bytes = await file.arrayBuffer();
  const buf = Buffer.from(bytes);

  // On Vercel serverless, store small poster/backdrop images as Data URLs so Designer upload works live
  if (IS_SERVERLESS) {
    if (buf.length > 3 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Rasm hajmi 3 MB dan kichik bo‘lishi kerak" },
        { status: 400 }
      );
    }
    const mime = file.type || "image/jpeg";
    const dataUrl = `data:${mime};base64,${buf.toString("base64")}`;
    return NextResponse.json({
      url: dataUrl,
      size: file.size,
      name: file.name,
    });
  }

  const ext = path
    .extname(file.name || "")
    .toLowerCase()
    .replace(/[^.a-z0-9]/g, "");
  const safeExt = ext || (kind === "video" ? ".mp4" : ".jpg");

  const folder = kind === "video" ? "videos" : "posters";
  const targetDir = path.join(process.cwd(), "public", "uploads", folder);
  fs.mkdirSync(targetDir, { recursive: true });

  const filename = `${kind}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}${safeExt}`;
  const fullPath = path.join(targetDir, filename);

  fs.writeFileSync(fullPath, buf);

  return NextResponse.json({
    url: `/uploads/${folder}/${filename}`,
    size: file.size,
    name: file.name,
  });
}
