import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdminUser } from "@/lib/admin-auth";
import { hasPermission } from "@/lib/studio-store";
import {
  isSupabaseConfigured,
  sbUploadToStorage,
} from "@/lib/supabase-store";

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
  } else {
    if (!hasPermission(user, "media.upload_poster")) {
      return NextResponse.json(
        { error: "Poster / oblojka yuklashga ruxsatingiz yo‘q" },
        { status: 403 }
      );
    }
  }

  const ext = path
    .extname(file.name || "")
    .toLowerCase()
    .replace(/[^.a-z0-9]/g, "");
  const safeExt = ext || (kind === "video" ? ".mp4" : ".jpg");
  const folder: "videos" | "posters" = kind === "video" ? "videos" : "posters";
  const filename = `${kind}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}${safeExt}`;

  const bytes = await file.arrayBuffer();
  const buf = Buffer.from(bytes);

  // 1. Prefer permanent Supabase Cloud Storage whenever configured!
  if (isSupabaseConfigured()) {
    const publicUrl = await sbUploadToStorage(
      folder,
      filename,
      buf,
      file.type || (kind === "video" ? "video/mp4" : "image/jpeg")
    );
    if (publicUrl) {
      return NextResponse.json({
        url: publicUrl,
        size: file.size,
        name: file.name,
        storage: "supabase",
      });
    }
  }

  // 2. Fallback on Vercel without Supabase Storage
  if (IS_SERVERLESS) {
    if (kind === "video") {
      return NextResponse.json(
        {
          error:
            "Katta video fayl uchun pastdagi maydonga tayyor .m3u8 / .mp4 / YouTube havolasini kiriting (yoki Supabase Storage / Cloudflare R2 ulang).",
        },
        { status: 400 }
      );
    }
    if (buf.length > 3 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Rasm hajmi 3 MB dan kichik bo‘lishi kerak" },
        { status: 400 }
      );
    }
    const mime = file.type || "image/jpeg";
    return NextResponse.json({
      url: `data:${mime};base64,${buf.toString("base64")}`,
      size: file.size,
      name: file.name,
      storage: "inline",
    });
  }

  // 3. Local development disk storage
  const targetDir = path.join(process.cwd(), "public", "uploads", folder);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, filename), buf);

  return NextResponse.json({
    url: `/uploads/${folder}/${filename}`,
    size: file.size,
    name: file.name,
    storage: "local",
  });
}
