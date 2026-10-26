export interface LyricLine {
  time: number;
  text: string;
  translation?: string;
}

/**
 * 解析标准 LRC 歌词文本
 *
 * 时间标签：分钟位 1~3 位（长曲目会出现 [123:45]），毫秒 1~3 位，
 * 小数点也接受冒号（部分播放器导出 [mm:ss:xx]）。
 * 另外支持 [offset:+/-ms] —— 整首歌词的统一偏移。
 */
const timeTagPattern = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?]/g;
const offsetPattern = /^\[offset:\s*([+-]?\d+)]/i;

export function parseLrc(input: string): LyricLine[] {
  const lines: LyricLine[] = [];
  let offsetMs = 0;

  for (const rawLine of input.split(/\r?\n/)) {
    // [offset:+500] 表示整首歌词提前 500ms 显示
    const offsetMatch = rawLine.trim().match(offsetPattern);

    if (offsetMatch && !timeTagPattern.test(rawLine)) {
      timeTagPattern.lastIndex = 0;
      offsetMs = Number(offsetMatch[1]) || 0;
      continue;
    }

    timeTagPattern.lastIndex = 0;
    // 一行可能带多个时间标签（网易云副歌重复行形如 [00:12][00:45]歌词），
    // 逐个展开成独立歌词行，避免第二个标签被当成正文
    const tags = [...rawLine.matchAll(timeTagPattern)];

    if (tags.length === 0) {
      continue;
    }

    // 正文位于最后一个时间标签之后
    const lastTag = tags[tags.length - 1];
    const text = rawLine.slice((lastTag.index ?? 0) + lastTag[0].length).trim();

    for (const tag of tags) {
      lines.push({
        time: toSeconds(tag[1], tag[2], tag[3]),
        text,
      });
    }
  }

  // 统一应用 offset（正数 = 歌词提前）
  if (offsetMs !== 0) {
    const delta = offsetMs / 1000;

    for (const line of lines) {
      line.time = Math.max(0, line.time - delta);
    }
  }

  return lines.sort((a, b) => a.time - b.time);
}

/**
 * 合并原文歌词和翻译歌词
 *
 * 原文与译文的时间戳经常差几十毫秒（两个文件分别校对过），
 * 按 0.01 秒精确匹配会大量漏配。改为在 ±500ms 内找最近的一条，
 * 且一条译文只配一次，避免重复行被反复占用。
 */
const TRANSLATION_MATCH_WINDOW = 0.5;

export function mergeLyrics(
  originalInput = "",
  translationInput = "",
): LyricLine[] {
  const original = parseLrc(originalInput);
  const translations = parseLrc(translationInput);

  if (translations.length === 0) {
    return original;
  }

  const used = new Set<number>();

  return original.map((line) => {
    let bestIndex = -1;
    let bestDelta = TRANSLATION_MATCH_WINDOW;

    for (let i = 0; i < translations.length; i += 1) {
      if (used.has(i)) {
        continue;
      }

      const delta = Math.abs(translations[i].time - line.time);

      if (delta <= bestDelta) {
        bestDelta = delta;
        bestIndex = i;
      }
    }

    if (bestIndex === -1) {
      return line;
    }

    used.add(bestIndex);

    return { ...line, translation: translations[bestIndex].text };
  });
}

function roundTime(time: number): number {
  return Math.round(time * 100) / 100;
}

function toSeconds(
  minutes: string,
  seconds: string,
  fraction: string | undefined,
): number {
  const milliseconds = Number((fraction ?? "0").padEnd(3, "0"));
  return (
    (Number(minutes) * 60 * 1000 + Number(seconds) * 1000 + milliseconds) / 1000
  );
}
