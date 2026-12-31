export interface WatchHistoryEntry {
  id: string;
  module: string;
  title: string;
  posterUrl: string;
  currentTime: number;
  duration: number;
  updatedAt: number;
}

const FAV_KEY = "cinepro_favorites_v1";
const HISTORY_KEY = "cinepro_watch_history_v1";

export function getFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(FAV_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function toggleFavorite(id: string): string[] {
  const list = getFavorites();
  const next = list.includes(id)
    ? list.filter((x) => x !== id)
    : [id, ...list];
  try {
    window.localStorage.setItem(FAV_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("cinepro-storage-updated"));
  } catch {
    // ignore quota errors
  }
  return next;
}

export function getWatchHistory(): WatchHistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as WatchHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveWatchProgress(entry: WatchHistoryEntry): void {
  if (typeof window === "undefined") return;
  try {
    const list = getWatchHistory().filter((x) => x.id !== entry.id);
    const next = [entry, ...list].slice(0, 20);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("cinepro-storage-updated"));
  } catch {
    // ignore
  }
}
