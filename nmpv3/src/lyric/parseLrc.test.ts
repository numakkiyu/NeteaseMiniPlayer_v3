import { describe, expect, it } from "vitest";
import { mergeLyrics, parseLrc } from "./parseLrc";

describe("parseLrc", () => {
  it("parses timestamps with centiseconds and milliseconds", () => {
    expect(parseLrc("[00:01.20]First\n[00:02.345]Second")).toEqual([
      { time: 1.2, text: "First" },
      { time: 2.345, text: "Second" },
    ]);
  });

  it("expands repeated time tags into separate lines", () => {
    // 网易云副歌重复行：一行多个时间标签，第二个标签不能被当成正文
    expect(parseLrc("[00:12.00][00:45.00]Chorus")).toEqual([
      { time: 12, text: "Chorus" },
      { time: 45, text: "Chorus" },
    ]);
  });

  it("keeps the text after the last time tag only", () => {
    expect(parseLrc("[00:01.00][00:02.00][00:03.00]Repeat")).toEqual([
      { time: 1, text: "Repeat" },
      { time: 2, text: "Repeat" },
      { time: 3, text: "Repeat" },
    ]);
  });

  it("ignores lines without time tags", () => {
    expect(parseLrc("[ar:Artist]\n[00:01.00]Lyric")).toEqual([
      { time: 1, text: "Lyric" },
    ]);
  });
});

describe("mergeLyrics", () => {
  it("merges translated lines by timestamp", () => {
    expect(mergeLyrics("[00:01.00]Original", "[00:01.00]Translation")).toEqual([
      { time: 1, text: "Original", translation: "Translation" },
    ]);
  });

  it("supports 1~3 digit minutes and colon milliseconds", () => {
    const parsed = parseLrc("[1:05.50]a\n[123:45]b\n[02:03:25]c");

    // parseLrc 会对结果按时间升序排序
    expect(parsed.map((line) => Math.round(line.time * 100) / 100)).toEqual([
      65.5,
      123.25,
      123 * 60 + 45,
    ]);
  });

  it("applies the global offset tag", () => {
    const parsed = parseLrc("[offset:+500]\n[00:10.00]a\n[00:20.00]b");

    expect(Math.round(parsed[0].time * 100) / 100).toBe(9.5);
    expect(Math.round(parsed[1].time * 100) / 100).toBe(19.5);
  });

  it("never produces negative time when offset is large", () => {
    const parsed = parseLrc("[offset:+5000]\n[00:01.00]a");

    expect(parsed[0].time).toBe(0);
  });

  it("matches translation lines within 500ms instead of requiring exact equality", () => {
    const merged = mergeLyrics("[00:10.00]原文", "[00:10.30]译文");

    expect(merged[0].translation).toBe("译文");
  });

  it("does not reuse one translation line twice", () => {
    const merged = mergeLyrics(
      "[00:10.00]a\n[00:10.10]b",
      "[00:10.05]译文",
    );

    const withTranslation = merged.filter((line) => line.translation);

    expect(withTranslation).toHaveLength(1);
  });
});
