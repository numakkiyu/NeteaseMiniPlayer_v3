import type { NMPv3LyricLine } from "../types";

export interface NMPv3SyncedLyricDetail {
  index: number;
  line: NMPv3LyricLine | null;
  /** 当前句内部的平滑时间进度 0..1 */
  progress: number;
}

/**
 * 二分查找当前播放时间命中的歌词行索引（无命中返回 -1）
 */
export function findActiveLyricIndex(
  lyrics: readonly NMPv3LyricLine[],
  currentTime: number,
): number {
  if (lyrics.length === 0 || !Number.isFinite(currentTime)) {
    return -1;
  }

  let low = 0;
  let high = lyrics.length - 1;
  let hit = -1;

  while (low <= high) {
    const mid = (low + high) >> 1;
    if (currentTime >= lyrics[mid].time) {
      hit = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return hit;
}

/**
 * 根据当前播放时间查找对应的歌词行及句内进度详情
 */
export function syncLyricDetail(
  lyrics: readonly NMPv3LyricLine[],
  currentTime: number,
  duration = 0,
): NMPv3SyncedLyricDetail {
  const index = findActiveLyricIndex(lyrics, currentTime);

  if (index < 0) {
    return { index: -1, line: null, progress: 0 };
  }

  const line = lyrics[index] ?? null;
  if (!line) {
    return { index: -1, line: null, progress: 0 };
  }

  const nextLine = lyrics[index + 1];
  const endTime = nextLine
    ? Math.max(line.time + 0.25, nextLine.time)
    : duration > line.time + 0.4
      ? duration
      : line.time + 4.5;
  const span = Math.max(0.25, endTime - line.time);
  const progress = Math.max(0, Math.min(1, (currentTime - line.time) / span));

  return { index, line, progress };
}

/**
 * 根据当前播放时间查找对应的歌词行
 * 返回最后一个 time ≤ currentTime 的歌词行
 */
export function syncLyric(
  lyrics: readonly NMPv3LyricLine[],
  currentTime: number,
): NMPv3LyricLine | null {
  const index = findActiveLyricIndex(lyrics, currentTime);
  return index >= 0 ? (lyrics[index] ?? null) : null;
}
