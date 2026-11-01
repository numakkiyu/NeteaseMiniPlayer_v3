export type LangId = "en" | "ja" | "ko";
export type LevelId = "A1" | "A2" | "B1";
export type LessonType = "vocab" | "grammar" | "listening" | "speaking" | "challenge";
export type GoalId = "travel" | "career" | "exam" | "culture";

export interface VocabEntry {
  word: string;
  reading?: string;
  pos: string;
  meaning: string;
  example: string;
  exampleCn: string;
}

export interface GrammarQuestion {
  stem: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface GrammarPoint {
  title: string;
  explain: string;
  questions: GrammarQuestion[];
}

export interface ListeningQuestion {
  q: string;
  options: string[];
  answer: number;
}

export interface ListeningItem {
  transcript: string;
  translation: string;
  questions: ListeningQuestion[];
}

export interface SpeakingItem {
  text: string;
  reading?: string;
  translation: string;
  tip?: string;
}

export interface Unit {
  id: string;
  lang: LangId;
  level: LevelId;
  title: string;
  subtitle: string;
  theme: string;
  vocab: VocabEntry[];
  grammar: GrammarPoint[];
  listening: ListeningItem[];
  speaking: SpeakingItem[];
}

export interface LevelMeta {
  id: LevelId;
  name: string;
  desc: string;
}

export interface LanguageMeta {
  id: LangId;
  name: string;
  nativeName: string;
  code: string;
  color: string;
  learners: string;
  tagline: string;
  levels: LevelMeta[];
}

export interface Lesson {
  id: string;
  unitId: string;
  lang: LangId;
  level: LevelId;
  type: LessonType;
  title: string;
  minutes: number;
  xp: number;
  order: number;
}

export type SkillKey = "vocab" | "grammar" | "listening" | "speaking";

export interface SkillStat {
  attempts: number;
  correct: number;
}

export interface SkillSet {
  vocab: SkillStat;
  grammar: SkillStat;
  listening: SkillStat;
  speaking: SkillStat;
}

export interface DayActivity {
  xp: number;
  minutes: number;
  lessons: number;
}

export interface LessonRecord {
  score: number;
  xp: number;
  at: string;
  correct: number;
  total: number;
}

export interface LangProgress {
  records: Record<string, LessonRecord>;
  skills: SkillSet;
  activity: Record<string, DayActivity>;
  xp: number;
}

export interface BadgeUnlock {
  id: string;
  at: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  activeLang: LangId;
  level: LevelId;
  goal: GoalId;
  dailyGoal: number;
  xp: number;
  joinedAt: string;
  onboarded: boolean;
  activeDays: string[];
  progress: Record<LangId, LangProgress>;
  badges: BadgeUnlock[];
}

export interface Comment {
  id: string;
  authorId: string;
  text: string;
  at: string;
}

export interface Post {
  id: string;
  authorId: string;
  lang: LangId;
  text: string;
  at: string;
  likes: string[];
  comments: Comment[];
}

export interface CommunityUser {
  id: string;
  name: string;
  color: string;
  bio: string;
  xp: number;
}

export interface BadgeDef {
  id: string;
  name: string;
  desc: string;
  icon: string;
  tier: "bronze" | "silver" | "gold";
  check: (user: User, ctx: BadgeContext) => boolean;
}

export interface BadgeContext {
  totalLessons: number;
  totalXp: number;
  streak: number;
  perfectLessons: number;
  languages: number;
  skills: SkillSet;
}

export interface LessonResult {
  lessonId: string;
  lang: LangId;
  type: LessonType;
  correct: number;
  total: number;
  score: number;
  xp: number;
  minutes: number;
  skills: Partial<Record<SkillKey, SkillStat>>;
}
