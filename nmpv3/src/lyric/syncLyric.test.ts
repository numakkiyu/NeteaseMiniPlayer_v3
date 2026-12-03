import { describe, expect, it } from "vitest";
import { findActiveLyricIndex, syncLyric, syncLyricDetail } from "./syncLyric";

describe("syncLyric", () => {
  const lyrics = [
    { time: 1, text: "First" },
    { time: 3.5, text: "Second" },
    { time: 8, text: "Third" },
  ];

  it("returns null before the first line", () => {
    expect(syncLyric(lyrics, 0.5)).toBeNull();
  });

  it("returns the latest line at or before the current time", () => {
    expect(syncLyric(lyrics, 4)).toEqual({ time: 3.5, text: "Second" });
  });

  it("returns null for empty or invalid inputs", () => {
    expect(syncLyric([], 4)).toBeNull();
    expect(syncLyric(lyrics, Number.NaN)).toBeNull();
  });

  it("binary-searches active lyric index including duplicate timestamps", () => {
    const withDup = [
      { time: 2, text: "Intro A" },
      { time: 2, text: "Intro B" },
      { time: 6, text: "Verse" },
    ];
    expect(findActiveLyricIndex(withDup, 1.9)).toBe(-1);
    expect(findActiveLyricIndex(withDup, 2)).toBe(1);
    expect(findActiveLyricIndex(withDup, 5.99)).toBe(1);
    expect(findActiveLyricIndex(withDup, 6)).toBe(2);
  });

  it("computes intra-sentence progress in [0, 1] across intermediate and final lines", () => {
    expect(syncLyricDetail(lyrics, 0.4, 15)).toEqual({
      index: -1,
      line: null,
      progress: 0,
    });

    const mid = syncLyricDetail(lyrics, 2.25, 15);
    expect(mid.index).toBe(0);
    expect(mid.line?.text).toBe("First");
    expect(mid.progress).toBeCloseTo(0.5, 4);

    const tail = syncLyricDetail(lyrics, 11.5, 15);
    expect(tail.index).toBe(2);
    expect(tail.line?.text).toBe("Third");
    expect(tail.progress).toBeCloseTo((11.5 - 8) / (15 - 8), 4);
  });
});
