import { describe, expect, it } from "vitest";
import { normalizeConfig } from "../config/normalizeConfig";
import { derivePalette } from "../theme/derive";
import { palettePresets } from "../theme/presets";
import type { NMPv3RenderedElements } from "../ui/render";
import {
  FluidEdgeController,
  RoundedPerimeter,
  STEADY_MARQUEE_LEVEL,
  Spring1D,
  WALL_RESIST_PX,
  buildCornerTensionPath,
  buildPressedTensionPath,
  buildRoundedRectPath,
  computeEmbedWrapDynamics,
  isFluidCorner,
} from "./FluidEdgeController";

describe("流体边缘物理常量", () => {
  it("保持 14px 轻碰死区与 50% 常驻跑马灯亮度", () => {
    expect(WALL_RESIST_PX).toBe(14);
    expect(STEADY_MARQUEE_LEVEL).toBe(0.5);
  });
});

describe("Spring1D 一维弹簧物理", () => {
  it("在合理步进下平滑收敛至目标值并判定静止", () => {
    const spring = new Spring1D(0, 320, 30);
    spring.target = 120;
    for (let i = 0; i < 120; i += 1) {
      spring.step(1 / 60);
    }
    expect(spring.x).toBeCloseTo(120, 1);
    expect(spring.isSettled()).toBe(true);
  });

  it("忽略非法 dt 与 NaN 目标，setImmediate 立即归零速度", () => {
    const spring = new Spring1D(10, 280, 26);
    spring.target = Number.NaN;
    expect(spring.target).toBe(10);
    expect(spring.step(-0.1)).toBe(10);

    spring.target = 80;
    spring.step(1 / 60);
    expect(Math.abs(spring.v)).toBeGreaterThan(0);

    spring.setImmediate(42);
    expect(spring.x).toBe(42);
    expect(spring.target).toBe(42);
    expect(spring.v).toBe(0);
    expect(spring.isSettled()).toBe(true);
  });
});

describe("RoundedPerimeter 四角圆弧流道几何", () => {
  it("桌面视口使用 R = 28px 圆角且总周长精确闭合", () => {
    const perim = new RoundedPerimeter(1440, 900);
    expect(perim.R).toBe(28);
    const expected =
      2 * (1440 - 2 * 28) + 2 * (900 - 2 * 28) + 2 * Math.PI * 28;
    expect(perim.total).toBeCloseTo(expected, 4);
  });

  it("wrapS 与 signedDiff 在 0/total 接缝处走最短有向弧", () => {
    const perim = new RoundedPerimeter(1280, 720);
    expect(perim.wrapS(-25)).toBeCloseTo(perim.total - 25, 4);
    expect(perim.wrapS(perim.total + 18)).toBeCloseTo(18, 4);
    expect(perim.signedDiff(10, perim.total - 15)).toBeCloseTo(25, 4);
    expect(perim.signedDiff(perim.total - 15, 10)).toBeCloseTo(-25, 4);
  });

  it("覆盖四条直边与四个圆角，且内法线为单位向量", () => {
    const perim = new RoundedPerimeter(1280, 720);
    const seenEdges = new Set<string>();
    let cornerSamples = 0;

    for (let i = 0; i < 64; i += 1) {
      const pt = perim.pointAt((i / 64) * perim.total);
      seenEdges.add(pt.edge);
      if (pt.isCorner) cornerSamples += 1;
      expect(Math.hypot(pt.nx, pt.ny)).toBeCloseTo(1, 3);
      expect(Math.hypot(pt.tx, pt.ty)).toBeCloseTo(1, 3);
    }

    // 精确采样右上圆角中点
    const topRightMid = perim.pointAt(perim.cum[1] + perim.arcLen * 0.5);
    expect(topRightMid.isCorner).toBe(true);
    expect(cornerSamples).toBeGreaterThan(0);
    expect(seenEdges).toEqual(new Set(["top", "right", "bottom", "left"]));
  });

  it("nearestExactWall 准确识别四边最近触点与距离", () => {
    const perim = new RoundedPerimeter(1000, 800);
    expect(perim.nearestExactWall(500, 12)).toMatchObject({
      edge: "top",
      dist: 12,
    });
    expect(perim.nearestExactWall(991, 400)).toMatchObject({
      edge: "right",
      dist: 9,
    });
    expect(perim.nearestExactWall(500, 795)).toMatchObject({
      edge: "bottom",
      dist: 5,
    });
    expect(perim.nearestExactWall(6, 400)).toMatchObject({
      edge: "left",
      dist: 6,
    });
  });
});

describe("表面张力凹弯路径（零提前吸边与深压紧凑水滴耳）", () => {
  it("earStrength = 0 时严格退化为标准凸圆角矩形，绝不提前吸边", () => {
    const rounded = buildRoundedRectPath(56, 56, 420, 132, 22);
    const zeroEar = buildPressedTensionPath(
      420,
      132,
      56,
      200,
      180,
      1440,
      900,
      "right",
      0,
      22,
    );
    expect(zeroEar).toBe(rounded);
  });

  it("深压四边时生成合法闭合贝塞尔凹弯路径，完全没入后安全返回空串", () => {
    for (const edge of ["top", "right", "bottom", "left"] as const) {
      const path = buildPressedTensionPath(
        400,
        130,
        56,
        edge === "right" ? 1120 : edge === "left" ? -80 : 300,
        edge === "bottom" ? 810 : edge === "top" ? -40 : 300,
        1440,
        900,
        edge,
        0.85,
        22,
      );
      expect(path.startsWith("M ")).toBe(true);
      expect(path.endsWith("Z")).toBe(true);
      expect(path).toContain(" C ");
    }

    const fullySunk = buildPressedTensionPath(
      400,
      130,
      56,
      1445,
      300,
      1440,
      900,
      "right",
      1,
      22,
    );
    expect(fullySunk).toBe("");
  });
});

describe("四角流体嵌入几何（cornerInfo / nearestCorner / buildCornerTensionPath）", () => {
  it("RoundedPerimeter 精确计算四角顶点、45° 内法线与圆弧中点", () => {
    const perim = new RoundedPerimeter(1280, 720);
    const tl = perim.cornerInfo("top-left");
    const tr = perim.cornerInfo("top-right");
    const br = perim.cornerInfo("bottom-right");
    const bl = perim.cornerInfo("bottom-left");

    expect(tl).toMatchObject({ x: 0, y: 0, nx: 1, ny: 1 });
    expect(tr).toMatchObject({ x: 1280, y: 0, nx: -1, ny: 1 });
    expect(br).toMatchObject({ x: 1280, y: 720, nx: -1, ny: -1 });
    expect(bl).toMatchObject({ x: 0, y: 720, nx: 1, ny: -1 });

    for (const info of [tl, tr, br, bl]) {
      expect(Math.hypot(info.dnx, info.dny)).toBeCloseTo(1, 4);
      expect(perim.pointAt(info.s).isCorner).toBe(true);
    }

    expect(perim.nearestCorner(18, 22).corner).toBe("top-left");
    expect(perim.nearestCorner(1265, 16).corner).toBe("top-right");
    expect(perim.nearestCorner(1258, 704).corner).toBe("bottom-right");
    expect(perim.nearestCorner(24, 702).corner).toBe("bottom-left");
    expect(isFluidCorner("bottom-right")).toBe(true);
    expect(isFluidCorner("right")).toBe(false);
  });

  it("buildCornerTensionPath 在 ear = 0 时退化为标准圆角，深压四角生成合法双墙凹弯路径并在完全没入后返回空串", () => {
    const rounded = buildRoundedRectPath(56, 56, 360, 128, 20);
    const zeroEar = buildCornerTensionPath(
      360,
      128,
      56,
      1080,
      772,
      1440,
      900,
      "bottom-right",
      0,
      20,
    );
    expect(zeroEar).toBe(rounded);

    const cases = [
      { corner: "top-left" as const, left: -120, top: -40 },
      { corner: "top-right" as const, left: 1200, top: -40 },
      { corner: "bottom-right" as const, left: 1200, top: 820 },
      { corner: "bottom-left" as const, left: -120, top: 820 },
    ];

    for (const { corner, left, top } of cases) {
      const d = buildCornerTensionPath(
        360,
        128,
        56,
        left,
        top,
        1440,
        900,
        corner,
        0.9,
        20,
      );
      expect(d.startsWith("M ")).toBe(true);
      expect(d.endsWith("Z")).toBe(true);
      expect(d).toContain(" C ");
      expect(d).not.toContain("NaN");
    }

    expect(
      buildCornerTensionPath(
        360,
        128,
        56,
        1442,
        902,
        1440,
        900,
        "bottom-right",
        1,
        20,
      ),
    ).toBe("");
  });
});

describe("嵌入速度耦合跑马灯填充动力学", () => {
  it("慢推 (~45px/s) 慢速浸润，快甩 (>=780px/s) 激射合龙，随速度单调递增", () => {
    const slow = computeEmbedWrapDynamics(45);
    const medium = computeEmbedWrapDynamics(360);
    const fast = computeEmbedWrapDynamics(900);

    expect(slow.wrapFillRate).toBeCloseTo(0.34, 3);
    expect(slow.stiffness).toBeCloseTo(16, 3);
    expect(fast.wrapFillRate).toBeCloseTo(3.4, 3);
    expect(fast.stiffness).toBeCloseTo(220, 3);

    expect(medium.wrapFillRate).toBeGreaterThan(slow.wrapFillRate);
    expect(medium.wrapFillRate).toBeLessThan(fast.wrapFillRate);
    expect(fast.impulse).toBeGreaterThan(slow.impulse);
  });
});

describe("FluidEdgeController 无 DOM / 轻量替身安全降级", () => {
  it("在 Node 单测替身下不抛错且所有同步接口幂等安全", () => {
    const stubRoot = { dataset: {}, style: {} } as unknown as HTMLElement;
    const elements = { root: stubRoot } as unknown as NMPv3RenderedElements;
    const config = normalizeConfig();
    const controller = new FluidEdgeController(elements, config, {
      onPositionPersist: () => {},
      onCoverActivate: () => {},
      onExpandMinimized: () => {},
      onLyricSeek: () => {},
      isPlaylistOpen: () => false,
      isMinimized: () => false,
    });

    expect(controller.isActive()).toBe(false);
    expect(controller.isDockedInMarquee()).toBe(false);
    expect(controller.getLeftTop()).toBeNull();
    expect(
      controller.applyEmbedSpeedToWrap(820, true).wrapFillRate,
    ).toBeCloseTo(3.4, 2);

    const palette = derivePalette(palettePresets[0], "light");
    expect(() => {
      controller.syncConfig(config);
      controller.syncPalette(palette);
      controller.syncPlayback(true, 12.5);
      controller.syncLyric({
        time: 10,
        text: "夜色温柔",
        translation: "Gentle night",
      });
      controller.notifyLayoutChange();
      controller.setCenterFromLeftTop(24, 48);
      controller.resetUserPosition();
      controller.destroy();
    }).not.toThrow();
  });
});
