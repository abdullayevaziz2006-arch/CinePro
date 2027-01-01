"use client";

import React, { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { Film, Play, Settings2, Youtube } from "lucide-react";
import { CatalogItem } from "@/types/catalog";
import { getWatchHistory, saveWatchProgress } from "@/lib/storage";

interface LevelOption {
  index: number;
  label: string;
}

export function HlsVideoPlayer({ item }: { item: CatalogItem }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  // Detect if this is an official full YouTube film (UzbekkinoHD) OR uploaded/real MP4/HLS movie
  const isOfficialYoutubeFilm =
    item.id.startsWith("uzkino-") ||
    (!item.hlsUrl && Boolean(item.youtubeTrailerKey));
  const isUploadedVideo = item.hlsUrl.startsWith("/uploads/");
  const isRealFullMovie =
    isUploadedVideo ||
    item.id.startsWith("real-") ||
    item.id === "mov-tears-of-steel" ||
    item.id === "car-sintel" ||
    item.id === "car-big-buck-bunny";
  const isDirectVideoFile =
    /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(item.hlsUrl) || isUploadedVideo;

  const [mode, setMode] = useState<"hls" | "trailer">(
    isOfficialYoutubeFilm || (!isRealFullMovie && item.youtubeTrailerKey)
      ? "trailer"
      : "hls"
  );
  const [levels, setLevels] = useState<LevelOption[]>([
    { index: -1, label: "Auto" },
  ]);
  const [currentLevel, setCurrentLevel] = useState<number>(-1);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [statusMsg, setStatusMsg] = useState<string>("HLS oqimi tayyor");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (mode !== "hls") return;
    const video = videoRef.current;
    if (!video) return;

    let hls: Hls | null = null;
    const saved = getWatchHistory().find((x) => x.id === item.id);

    const restorePosition = () => {
      if (saved && saved.currentTime > 5 && saved.currentTime < (video.duration || Infinity) - 10) {
        video.currentTime = saved.currentTime;
      }
    };

    if (isDirectVideoFile && !item.hlsUrl.includes(".m3u8")) {
      video.src = item.hlsUrl;
      video.addEventListener("loadedmetadata", restorePosition);
      setLevels([{ index: -1, label: "Full HD" }]);
      setStatusMsg(isUploadedVideo ? "Studio yuklangan video" : "To‘liq metrajli HD film");
    } else if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
      });
      hlsRef.current = hls;
      hls.loadSource(item.hlsUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (_evt, data) => {
        const parsedLevels: LevelOption[] = [
          { index: -1, label: "Auto (Adaptive)" },
          ...data.levels
            .map((lvl, idx) => ({
              index: idx,
              label: lvl.height ? `${lvl.height}p` : `${Math.round(lvl.bitrate / 1000)}k`,
            }))
            .reverse(),
        ];
        setLevels(parsedLevels);
        setStatusMsg(`HLS Adaptive • ${data.levels.length} sifat darajasi`);
        restorePosition();
      });

      hls.on(Hls.Events.ERROR, (_evt, errData) => {
        if (errData.fatal) {
          hls?.destroy();
          if (item.fallbackMp4Url) {
            video.src = item.fallbackMp4Url;
            setStatusMsg("MP4 zaxira oqimi");
          } else {
            setStatusMsg("Oqimni yuklashda xatolik");
          }
        }
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = item.hlsUrl;
      video.addEventListener("loadedmetadata", restorePosition);
      setStatusMsg("Native HLS");
    } else if (item.fallbackMp4Url) {
      video.src = item.fallbackMp4Url;
      video.addEventListener("loadedmetadata", restorePosition);
      setStatusMsg("MP4");
    }

    const onTimeUpdate = () => {
      if (!video.duration || video.currentTime < 3) return;
      if (Math.floor(video.currentTime) % 5 === 0) {
        saveWatchProgress({
          id: item.id,
          module: item.module,
          title: item.title,
          posterUrl: item.posterUrl,
          currentTime: video.currentTime,
          duration: video.duration,
          updatedAt: Date.now(),
        });
      }
    };

    const onPlay = () => setStarted(true);

    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("play", onPlay);

    return () => {
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("play", onPlay);
      if (hls) {
        hls.destroy();
        hlsRef.current = null;
      }
    };
  }, [item, mode]);

  const handleQualityChange = (idx: number) => {
    setCurrentLevel(idx);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = idx;
    }
  };

  const handleSpeedChange = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-black shadow-2xl">
      {/* Top Player Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/90 bg-[#121216] px-4 py-2.5">
        <div className="flex items-center gap-2">
          {item.youtubeTrailerKey && (
            <button
              type="button"
              onClick={() => setMode("trailer")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                mode === "trailer"
                  ? "bg-yellow-400 text-black"
                  : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
              }`}
            >
              <Youtube className="h-3.5 w-3.5" />
              {isOfficialYoutubeFilm
                ? "To‘liq Film (Uzbekkino • YouTube HD)"
                : "Rasmiy Treyler"}
            </button>
          )}

          {!isOfficialYoutubeFilm && (
            <button
              type="button"
              onClick={() => setMode("hls")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                mode === "hls"
                  ? "bg-yellow-400 text-black"
                  : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
              }`}
            >
              <Film className="h-3.5 w-3.5" />
              {isUploadedVideo
                ? "To‘liq Video (Studio)"
                : isRealFullMovie
                ? "To‘liq Film (HD / 4K)"
                : "HLS Pleyer Testi (Demo)"}
            </button>
          )}
        </div>

        {mode === "hls" && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="hidden sm:inline rounded-md bg-zinc-900 px-2 py-1 font-mono text-[11px] text-emerald-400">
              {statusMsg}
            </span>

            <div className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1">
              <Settings2 className="h-3.5 w-3.5 text-zinc-400" />
              <select
                value={currentLevel}
                onChange={(e) => handleQualityChange(Number(e.target.value))}
                className="bg-transparent text-xs font-semibold text-zinc-200 outline-none"
                aria-label="Video sifati"
              >
                {levels.map((lvl) => (
                  <option
                    key={lvl.index}
                    value={lvl.index}
                    className="bg-zinc-900 text-zinc-100"
                  >
                    {lvl.label}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={playbackRate}
              onChange={(e) => handleSpeedChange(Number(e.target.value))}
              className="rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs font-semibold text-zinc-200 outline-none"
              aria-label="Ijro tezligi"
            >
              {[0.75, 1, 1.25, 1.5, 2].map((r) => (
                <option key={r} value={r} className="bg-zinc-900 text-zinc-100">
                  {r}x
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Viewport */}
      <div className="relative aspect-video w-full bg-black">
        {mode === "trailer" && item.youtubeTrailerKey ? (
          <iframe
            src={`https://www.youtube.com/embed/${item.youtubeTrailerKey}?rel=0`}
            title={`${item.title} — Treyler`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          <>
            <video
              ref={videoRef}
              controls
              playsInline
              poster={item.backdropUrl}
              className="h-full w-full bg-black object-contain"
            />
            {!started && (
              <button
                type="button"
                onClick={() => videoRef.current?.play()}
                className="group absolute inset-0 flex flex-col items-center justify-center bg-black/45 transition hover:bg-black/25"
              >
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-yellow-400 text-black shadow-2xl shadow-yellow-400/30 transition group-hover:scale-110">
                  <Play className="ml-1 h-9 w-9 fill-black" />
                </span>
                <span className="mt-3 max-w-md rounded-2xl bg-black/80 px-4 py-2 text-center text-xs font-semibold text-zinc-200 backdrop-blur">
                  {isRealFullMovie
                    ? `«${item.title}» — to‘liq filmni tomosha qilish`
                    : "HLS Adaptive pleyer testi (TMDB to‘liq video bermaydi — qonuniy Blender 4K test oqimi qo‘yiladi)"}
                </span>
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
