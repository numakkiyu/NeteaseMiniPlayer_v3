export function dateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function shiftDays(days: number, from: Date = new Date()): Date {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  return d;
}

export function lastDayKeys(count: number, end: Date = new Date()): string[] {
  return Array.from({ length: count }, (_, i) => dateKey(shiftDays(-(count - 1 - i), end)));
}

export function computeStreak(activeDays: string[]): number {
  if (!activeDays.length) return 0;
  const set = new Set(activeDays);
  let cursor = new Date();
  if (!set.has(dateKey(cursor))) {
    cursor = shiftDays(-1);
    if (!set.has(dateKey(cursor))) return 0;
  }
  let streak = 0;
  while (set.has(dateKey(cursor))) {
    streak += 1;
    cursor = shiftDays(-1, cursor);
  }
  return streak;
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "刚刚";
  if (mins < 60) return `${mins} 分钟前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} 天前`;
  return new Date(iso).toLocaleDateString("zh-CN", { month: "short", day: "numeric" });
}

export function weekdayShort(key: string): string {
  const d = new Date(`${key}T12:00:00`);
  return ["日", "一", "二", "三", "四", "五", "六"][d.getDay()];
}

export function greeting(date: Date = new Date()): string {
  const h = date.getHours();
  if (h < 5) return "夜深了";
  if (h < 11) return "早上好";
  if (h < 14) return "中午好";
  if (h < 18) return "下午好";
  return "晚上好";
}

export function pct(value: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((value / total) * 100);
}

export function rankByXp(xp: number): { name: string; next: number; index: number } {
  const tiers = [
    { name: "初识者", at: 0 },
    { name: "探索者", at: 300 },
    { name: "旅人", at: 800 },
    { name: "领航员", at: 1500 },
    { name: "多语者", at: 3000 },
  ];
  let index = 0;
  tiers.forEach((t, i) => {
    if (xp >= t.at) index = i;
  });
  return { name: tiers[index].name, next: tiers[index + 1]?.at ?? tiers[index].at, index };
}

export function formatNumber(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(1)}w`;
  return String(n);
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}
