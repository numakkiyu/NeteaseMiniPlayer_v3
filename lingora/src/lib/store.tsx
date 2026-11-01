import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { BadgeContext, BadgeDef, LangId, LessonResult, Post, User } from "../types";
import { badges } from "../data/achievements";
import { seedPosts } from "../data/community";
import { buildDemoUser, emptyProgressMap, emptySkills } from "./seed";
import { computeStreak, dateKey } from "./utils";

interface AppState {
  users: User[];
  currentUserId: string | null;
  posts: Post[];
}

interface StoreValue {
  state: AppState;
  user: User | null;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  register: (name: string, email: string, password: string) => { ok: boolean; error?: string };
  demoLogin: () => void;
  logout: () => void;
  onboard: (payload: { lang: LangId; level: User["level"]; goal: User["goal"]; dailyGoal: number }) => void;
  completeLesson: (result: LessonResult) => { xp: number; newBadges: BadgeDef[] };
  switchLang: (lang: LangId) => void;
  updateUser: (patch: Partial<User>) => void;
  addPost: (text: string, lang: LangId) => void;
  toggleLike: (postId: string) => void;
  addComment: (postId: string, text: string) => void;
  resetDemo: () => void;
}

const STORAGE_KEY = "lingora:v1";

function initialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed.users?.length) {
        return { users: parsed.users, currentUserId: parsed.currentUserId ?? null, posts: parsed.posts ?? seedPosts };
      }
    }
  } catch {
    // 忽略损坏的本地数据，回退到演示数据
  }
  return { users: [buildDemoUser()], currentUserId: null, posts: seedPosts };
}

function totalSkills(user: User) {
  const merged = emptySkills();
  const recordLanguages = new Set<LangId>();
  (Object.keys(user.progress) as LangId[]).forEach((lang) => {
    const p = user.progress[lang];
    if (Object.keys(p.records).length > 0) recordLanguages.add(lang);
    (Object.keys(merged) as (keyof typeof merged)[]).forEach((key) => {
      merged[key].attempts += p.skills[key].attempts;
      merged[key].correct += p.skills[key].correct;
    });
  });
  return { merged, languages: recordLanguages.size };
}

function badgeContext(user: User): BadgeContext {
  const totalLessons = (Object.keys(user.progress) as LangId[]).reduce(
    (sum, lang) => sum + Object.keys(user.progress[lang].records).length,
    0,
  );
  const perfectLessons = (Object.keys(user.progress) as LangId[]).reduce(
    (sum, lang) => sum + Object.values(user.progress[lang].records).filter((r) => r.score >= 100).length,
    0,
  );
  const { merged, languages } = totalSkills(user);
  return {
    totalLessons,
    totalXp: user.xp,
    streak: computeStreak(user.activeDays),
    perfectLessons,
    languages,
    skills: merged,
  };
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const user = state.users.find((u) => u.id === state.currentUserId) ?? null;

  function login(email: string, password: string) {
    const target = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!target) return { ok: false, error: "该邮箱还没有注册账户" };
    if (target.password !== password) return { ok: false, error: "密码不正确，请再试一次" };
    setState((s) => ({ ...s, currentUserId: target.id }));
    return { ok: true };
  }

  function register(name: string, email: string, password: string) {
    const cleanEmail = email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: "该邮箱已注册，请直接登录" };
    }
    const now = new Date().toISOString();
    const newUser: User = {
      id: `u-${Date.now()}`,
      name: name.trim() || "学习者",
      email: cleanEmail,
      password,
      activeLang: "en",
      level: "A1",
      goal: "travel",
      dailyGoal: 30,
      xp: 0,
      joinedAt: now,
      onboarded: false,
      activeDays: [],
      progress: emptyProgressMap(),
      badges: [],
    };
    setState((s) => ({ ...s, users: [...s.users, newUser], currentUserId: newUser.id }));
    return { ok: true };
  }

  function demoLogin() {
    setState((s) => {
      const demo = s.users.find((u) => u.id === "u-demo") ?? buildDemoUser();
      const users = s.users.some((u) => u.id === "u-demo") ? s.users : [...s.users, demo];
      return { ...s, users, currentUserId: demo.id };
    });
  }

  function logout() {
    setState((s) => ({ ...s, currentUserId: null }));
  }

  function onboard(payload: { lang: LangId; level: User["level"]; goal: User["goal"]; dailyGoal: number }) {
    if (!user) return;
    setState((s) => ({
      ...s,
      users: s.users.map((u) => (u.id === user.id ? { ...u, ...payload, onboarded: true } : u)),
    }));
  }

  function switchLang(lang: LangId) {
    if (!user) return;
    setState((s) => ({
      ...s,
      users: s.users.map((u) => (u.id === user.id ? { ...u, activeLang: lang } : u)),
    }));
  }

  function updateUser(patch: Partial<User>) {
    if (!user) return;
    setState((s) => ({
      ...s,
      users: s.users.map((u) => (u.id === user.id ? { ...u, ...patch } : u)),
    }));
  }

  function completeLesson(result: LessonResult) {
    if (!user) return { xp: 0, newBadges: [] as BadgeDef[] };
    const today = dateKey();
    const existing = user.progress[result.lang].records[result.lessonId];
    const firstTime = !existing;
    const xpEarned = firstTime ? result.xp : Math.max(10, Math.round(result.xp * 0.25));
    const newBadges: BadgeDef[] = [];

    setState((s) => {
      const users = s.users.map((u) => {
        if (u.id !== user.id) return u;
        const progress = { ...u.progress };
        const langProgress = { ...progress[result.lang] };
        const records = { ...langProgress.records, [result.lessonId]: {
          score: Math.max(existing?.score ?? 0, result.score),
          xp: Math.max(existing?.xp ?? 0, result.xp),
          at: new Date().toISOString(),
          correct: result.correct,
          total: result.total,
        } };
        const skills = { ...langProgress.skills };
        (Object.keys(result.skills) as (keyof typeof skills)[]).forEach((key) => {
          const stat = result.skills[key];
          if (!stat) return;
          skills[key] = {
            attempts: skills[key].attempts + stat.attempts,
            correct: skills[key].correct + stat.correct,
          };
        });
        const activity = { ...langProgress.activity };
        const day = activity[today] ?? { xp: 0, minutes: 0, lessons: 0 };
        activity[today] = {
          xp: day.xp + xpEarned,
          minutes: day.minutes + result.minutes,
          lessons: day.lessons + (firstTime ? 1 : 0),
        };
        progress[result.lang] = { ...langProgress, records, skills, activity, xp: langProgress.xp + xpEarned };

        const next: User = {
          ...u,
          xp: u.xp + xpEarned,
          activeDays: u.activeDays.includes(today) ? u.activeDays : [...u.activeDays, today],
          progress,
        };
        const ctx = badgeContext(next);
        const unlocked = badges.filter((b) => !next.badges.some((ub) => ub.id === b.id) && b.check(next, ctx));
        if (unlocked.length) {
          next.badges = [...next.badges, ...unlocked.map((b) => ({ id: b.id, at: new Date().toISOString() }))];
          newBadges.push(...unlocked);
        }
        return next;
      });
      return { ...s, users };
    });

    if (newBadges.length) {
      newBadges.forEach((badge, index) => {
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent("lingora:badge", { detail: badge }));
        }, index * 450);
      });
    }

    return { xp: xpEarned, newBadges };
  }

  function addPost(text: string, lang: LangId) {
    if (!user || !text.trim()) return;
    const post: Post = {
      id: `p-${Date.now()}`,
      authorId: user.id,
      lang,
      text: text.trim(),
      at: new Date().toISOString(),
      likes: [],
      comments: [],
    };
    setState((s) => ({ ...s, posts: [post, ...s.posts] }));
  }

  function toggleLike(postId: string) {
    if (!user) return;
    setState((s) => ({
      ...s,
      posts: s.posts.map((p) => {
        if (p.id !== postId) return p;
        const liked = p.likes.includes(user.id);
        return { ...p, likes: liked ? p.likes.filter((id) => id !== user.id) : [...p.likes, user.id] };
      }),
    }));
  }

  function addComment(postId: string, text: string) {
    if (!user || !text.trim()) return;
    setState((s) => ({
      ...s,
      posts: s.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                { id: `c-${Date.now()}`, authorId: user.id, text: text.trim(), at: new Date().toISOString() },
              ],
            }
          : p,
      ),
    }));
  }

  function resetDemo() {
    const demo = buildDemoUser();
    localStorage.removeItem(STORAGE_KEY);
    setState({ users: [demo], currentUserId: demo.id, posts: seedPosts });
  }

  const value: StoreValue = {
    state,
    user,
    login,
    register,
    demoLogin,
    logout,
    onboard,
    completeLesson,
    switchLang,
    updateUser,
    addPost,
    toggleLike,
    addComment,
    resetDemo,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore 必须在 StoreProvider 内使用");
  return ctx;
}
