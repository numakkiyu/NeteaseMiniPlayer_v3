import type { LanguageMeta, LangId, Lesson, LessonType, LevelId, Unit } from "../types";
import { englishUnits } from "./english";
import { japaneseUnits } from "./japanese";
import { koreanUnits } from "./korean";

const levels = [
  { id: "A1" as LevelId, name: "入门", desc: "建立日常表达的基本框架" },
  { id: "A2" as LevelId, name: "进阶", desc: "应对旅行与生活场景" },
  { id: "B1" as LevelId, name: "独立", desc: "职场沟通与观点表达" },
];

export const languages: LanguageMeta[] = [
  {
    id: "en",
    name: "英语",
    nativeName: "English",
    code: "EN",
    color: "#2f6b5c",
    learners: "42.6 万",
    tagline: "从自我介绍到职场协作，用英语打开更大的世界。",
    levels,
  },
  {
    id: "ja",
    name: "日语",
    nativeName: "日本語",
    code: "JP",
    color: "#c9482f",
    learners: "28.3 万",
    tagline: "从五十音之后的第一次自我介绍，到自然使用敬语。",
    levels,
  },
  {
    id: "ko",
    name: "韩语",
    nativeName: "한국어",
    code: "KR",
    color: "#3d4f8c",
    learners: "19.4 万",
    tagline: "从问候到点单，用韩语完成一次真实的旅行。",
    levels,
  },
];

export const units: Unit[] = [...englishUnits, ...japaneseUnits, ...koreanUnits];

export const languageById: Record<LangId, LanguageMeta> = {
  en: languages[0],
  ja: languages[1],
  ko: languages[2],
};

const typeMeta: Record<LessonType, { title: string; minutes: number; xp: number }> = {
  vocab: { title: "词汇记忆", minutes: 6, xp: 40 },
  grammar: { title: "语法练习", minutes: 8, xp: 45 },
  listening: { title: "听力训练", minutes: 7, xp: 45 },
  speaking: { title: "口语跟读", minutes: 9, xp: 50 },
  challenge: { title: "单元挑战", minutes: 10, xp: 70 },
};

const lessonOrder: LessonType[] = ["vocab", "grammar", "listening", "speaking", "challenge"];

export const lessons: Lesson[] = units.flatMap((unit) =>
  lessonOrder.map((type, index) => {
    const meta = typeMeta[type];
    return {
      id: `${unit.id}-${type}`,
      unitId: unit.id,
      lang: unit.lang,
      level: unit.level,
      type,
      title: `${unit.title} · ${meta.title}`,
      minutes: meta.minutes,
      xp: meta.xp,
      order: index,
    } satisfies Lesson;
  }),
);

export const lessonsById: Record<string, Lesson> = Object.fromEntries(lessons.map((l) => [l.id, l]));
export const unitsById: Record<string, Unit> = Object.fromEntries(units.map((u) => [u.id, u]));

export function getUnits(lang: LangId): Unit[] {
  return units.filter((u) => u.lang === lang);
}

export function getLessonsOfUnit(unitId: string): Lesson[] {
  return lessons.filter((l) => l.unitId === unitId).sort((a, b) => a.order - b.order);
}

export function getLanguageLessons(lang: LangId): Lesson[] {
  return getUnits(lang).flatMap((u) => getLessonsOfUnit(u.id));
}

export function getUnitOfLesson(lessonId: string): Unit | undefined {
  const lesson = lessonsById[lessonId];
  return lesson ? unitsById[lesson.unitId] : undefined;
}

export function getLevelMeta(level: LevelId) {
  return levels.find((l) => l.id === level)!;
}

export const levelOrder: LevelId[] = ["A1", "A2", "B1"];

export function langColor(lang: LangId): string {
  return languageById[lang].color;
}

export const wordSpells: { text: string; translit: string; lang: string; color: string }[] = [
  { text: "Bonjour", translit: "法语 · 你好", lang: "FR", color: "#c9482f" },
  { text: "こんにちは", translit: "日语 · 你好", lang: "JP", color: "#c9482f" },
  { text: "Hello", translit: "英语 · 你好", lang: "EN", color: "#2f6b5c" },
];
