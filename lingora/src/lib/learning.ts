import type { LangId, Lesson, LessonType, SkillKey, Unit, User } from "../types";
import { getLanguageLessons, getLessonsOfUnit, getUnitOfLesson, langColor, levelOrder, unitsById } from "../data/curriculum";
import { pct } from "./utils";

export const skillLabels: Record<SkillKey, string> = {
  vocab: "词汇",
  grammar: "语法",
  listening: "听力",
  speaking: "口语",
};

export const lessonTypeLabels: Record<LessonType, string> = {
  vocab: "词汇",
  grammar: "语法",
  listening: "听力",
  speaking: "口语",
  challenge: "挑战",
};

export const goalLabels: Record<User["goal"], { name: string; note: string; reason: string }> = {
  travel: { name: "旅行沟通", note: "问路、点单与酒店场景优先", reason: "按「旅行」目标，优先生活与出行场景" },
  career: { name: "职场进阶", note: "会议、邮件与表达优先", reason: "按「职场」目标，优先会议与邮件表达" },
  exam: { name: "考试准备", note: "分级考点与语法专项优先", reason: "按「考试」目标，优先分级考点" },
  culture: { name: "文化兴趣", note: "影视、文化与日常表达优先", reason: "按「文化」兴趣，优先真实生活表达" },
};

export function langUnitCount(lang: LangId): number {
  return getLanguageLessons(lang).length;
}

export function completedLessons(user: User, lang: LangId): number {
  return Object.keys(user.progress[lang].records).length;
}

export function languageProgressPct(user: User, lang: LangId): number {
  return pct(completedLessons(user, lang), langUnitCount(lang));
}

export function isLessonDone(user: User, lessonId: string): boolean {
  return Boolean(user.progress[lessonId.split("-")[0] as LangId]?.records[lessonId]);
}

export function isLessonDoneByLang(user: User, lesson: Lesson): boolean {
  return Boolean(user.progress[lesson.lang].records[lesson.id]);
}

export function isLessonUnlocked(user: User, lesson: Lesson): boolean {
  const ordered = getLanguageLessons(lesson.lang);
  const index = ordered.findIndex((l) => l.id === lesson.id);
  if (index <= 0) return true;
  const firstOfLevel = ordered.find(
    (l) => l.level === lesson.level && l.order === 0 && getUnitOfLesson(l.id)?.level === lesson.level,
  );
  const selectedLevelIndex = levelOrder.indexOf(user.level);
  if (lesson.order === 0 && firstOfLevel?.id === lesson.id && levelOrder.indexOf(lesson.level) <= selectedLevelIndex) {
    return true;
  }
  return Boolean(user.progress[lesson.lang].records[ordered[index - 1].id]);
}

export function unitCompleted(user: User, unit: Unit): number {
  return getLessonsOfUnit(unit.id).filter((l) => user.progress[unit.lang].records[l.id]).length;
}

export function unitProgressPct(user: User, unit: Unit): number {
  return pct(unitCompleted(user, unit), getLessonsOfUnit(unit.id).length);
}

export function nextLesson(user: User, lang: LangId): Lesson {
  const ordered = getLanguageLessons(lang);
  const found = ordered.find((l) => !user.progress[lang].records[l.id]);
  return found ?? ordered[ordered.length - 1];
}

export function aggregateSkills(user: User, lang: LangId) {
  const skills = user.progress[lang].skills;
  return (Object.keys(skills) as SkillKey[]).map((key) => ({
    key,
    label: skillLabels[key],
    attempts: skills[key].attempts,
    correct: skills[key].correct,
    accuracy: skills[key].attempts ? pct(skills[key].correct, skills[key].attempts) : 0,
  }));
}

export function weakestSkill(user: User, lang: LangId) {
  const rows = aggregateSkills(user, lang).filter((r) => r.attempts >= 4);
  if (!rows.length) return null;
  return [...rows].sort((a, b) => a.accuracy - b.accuracy)[0];
}

export interface PathReason {
  label: string;
  kind: "unit" | "skill" | "goal" | "goal-gap" | "level";
}

export interface Recommendation {
  lesson: Lesson;
  unit: Unit;
  reasons: PathReason[];
  weak: ReturnType<typeof weakestSkill>;
  todayXp: number;
  remainingXp: number;
  estimatedMinutes: number;
}

export function recommendNext(user: User): Recommendation {
  const lang = user.activeLang;
  const lesson = nextLesson(user, lang);
  const unit = unitsById[lesson.unitId] ?? getUnitOfLesson(lesson.id)!;
  const weak = weakestSkill(user, lang);
  const today = new Date();
  const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const todayXp = user.progress[lang].activity[key]?.xp ?? 0;
  const remainingXp = Math.max(0, user.dailyGoal - todayXp);

  const reasons: PathReason[] = [];
  const done = Object.keys(user.progress[lang].records).length;
  const unitDone = unitCompleted(user, unit);

  if (done === 0) {
    reasons.push({ label: "从入门第一课开始", kind: "level" });
  } else if (unitDone > 0) {
    reasons.push({ label: `上次停在 ${unit.title}`, kind: "unit" });
  } else {
    reasons.push({ label: `新单元 · ${unit.title}`, kind: "unit" });
  }

  if (weak) {
    reasons.push({ label: `${weak.label}正确率 ${weak.accuracy}%`, kind: "skill" });
  }
  reasons.push({ label: goalLabels[user.goal].reason, kind: "goal" });
  if (remainingXp > 0) {
    reasons.push({ label: `今日目标还差 ${remainingXp} XP`, kind: "goal-gap" });
  }

  return {
    lesson,
    unit,
    reasons: reasons.slice(0, 3),
    weak,
    todayXp,
    remainingXp,
    estimatedMinutes: lesson.minutes,
  };
}

export function colorForLang(lang: LangId): string {
  return langColor(lang);
}
