import type { LangId, LangProgress, LessonRecord, SkillSet, User } from "../types";
import { dateKey, shiftDays } from "./utils";

export function emptySkills(): SkillSet {
  return {
    vocab: { attempts: 0, correct: 0 },
    grammar: { attempts: 0, correct: 0 },
    listening: { attempts: 0, correct: 0 },
    speaking: { attempts: 0, correct: 0 },
  };
}

export function emptyProgress(): LangProgress {
  return { records: {}, skills: emptySkills(), activity: {}, xp: 0 };
}

export function emptyProgressMap(): Record<LangId, LangProgress> {
  return { en: emptyProgress(), ja: emptyProgress(), ko: emptyProgress() };
}

const iso = (daysAgo: number, hour = 20) => {
  const d = shiftDays(-daysAgo);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
};

const rec = (score: number, xp: number, correct: number, total: number, daysAgo: number): LessonRecord => ({
  score,
  xp,
  correct,
  total,
  at: iso(daysAgo),
});

export function buildDemoUser(): User {
  const enRecords: Record<string, LessonRecord> = {
    "en-a1-1-vocab": rec(92, 60, 11, 12, 13),
    "en-a1-1-grammar": rec(85, 55, 4, 5, 12),
    "en-a1-1-listening": rec(78, 50, 3, 4, 11),
    "en-a1-1-speaking": rec(88, 60, 3, 3, 10),
    "en-a1-1-challenge": rec(90, 80, 5, 6, 9),
    "en-a1-2-vocab": rec(100, 60, 6, 6, 8),
    "en-a1-2-grammar": rec(82, 55, 4, 5, 7),
    "en-a1-2-listening": rec(76, 50, 3, 4, 6),
    "en-a1-2-speaking": rec(84, 60, 3, 3, 5),
    "en-a1-2-challenge": rec(88, 80, 5, 6, 4),
    "en-a2-1-vocab": rec(90, 55, 5, 6, 2),
    "en-a2-1-grammar": rec(74, 45, 3, 5, 1),
  };
  const jaRecords: Record<string, LessonRecord> = {
    "ja-a1-1-vocab": rec(86, 50, 5, 6, 3),
    "ja-a1-1-grammar": rec(70, 40, 3, 4, 2),
  };

  const days = [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
  const xpDays = [45, 55, 0, 70, 60, 40, 0, 65, 80, 50, 55, 45, 75, 60];
  const activity: Record<string, { xp: number; minutes: number; lessons: number }> = {};
  days.forEach((d, i) => {
    if (xpDays[i] > 0) {
      activity[dateKey(shiftDays(-d))] = { xp: xpDays[i], minutes: Math.round(xpDays[i] / 8), lessons: i % 2 === 0 ? 1 : 2 };
    }
  });

  const enSkills: SkillSet = {
    vocab: { attempts: 64, correct: 55 },
    grammar: { attempts: 30, correct: 23 },
    listening: { attempts: 20, correct: 15 },
    speaking: { attempts: 12, correct: 9 },
  };
  const jaSkills: SkillSet = {
    vocab: { attempts: 12, correct: 10 },
    grammar: { attempts: 4, correct: 3 },
    listening: { attempts: 4, correct: 3 },
    speaking: { attempts: 2, correct: 1 },
  };

  const enXp = Object.values(enRecords).reduce((sum, r) => sum + r.xp, 0);
  const jaXp = Object.values(jaRecords).reduce((sum, r) => sum + r.xp, 0);

  const activeDays = [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13].map((d) => dateKey(shiftDays(-d)));

  return {
    id: "u-demo",
    name: "阿澪",
    email: "demo@lingora.app",
    password: "lingora",
    activeLang: "en",
    level: "A2",
    goal: "travel",
    dailyGoal: 60,
    xp: enXp + jaXp,
    joinedAt: iso(45),
    onboarded: true,
    activeDays,
    progress: {
      en: { records: enRecords, skills: enSkills, activity, xp: enXp },
      ja: { records: jaRecords, skills: jaSkills, activity: {}, xp: jaXp },
      ko: emptyProgress(),
    },
    badges: [
      { id: "first-step", at: iso(13) },
      { id: "streak-3", at: iso(9) },
      { id: "streak-7", at: iso(2) },
      { id: "xp-500", at: iso(5) },
      { id: "polyglot", at: iso(3) },
      { id: "perfect", at: iso(8) },
    ],
  };
}
