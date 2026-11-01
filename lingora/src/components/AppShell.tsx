import type { CSSProperties, ReactNode } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useStore } from "../lib/store";
import { computeStreak, dateKey } from "../lib/utils";
import { languageById } from "../data/curriculum";
import { Icon, type IconName } from "./Icon";
import { Avatar } from "./ui";

const navItems: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: "/app", label: "学习首页", icon: "home", end: true },
  { to: "/app/courses", label: "分级课程", icon: "layers" },
  { to: "/app/progress", label: "学习进度", icon: "chart" },
  { to: "/app/community", label: "社区交流", icon: "users" },
  { to: "/app/achievements", label: "成就徽章", icon: "award" },
  { to: "/app/profile", label: "个人中心", icon: "settings" },
];

const mobileItems = navItems.slice(0, 4).concat([{ to: "/app/profile", label: "我的", icon: "user" }]);

export function AppShell() {
  const { user } = useStore();
  if (!user) return null;
  const lang = languageById[user.activeLang];
  const streak = computeStreak(user.activeDays);
  const today = user.progress[user.activeLang].activity[dateKey()]?.xp ?? 0;
  const goalDone = today >= user.dailyGoal;

  return (
    <div className="app">
      <aside className="side">
        <Link to="/app" className="side__brand">
          <Icon name="globe" size={22} />
          <span>Lingora</span>
        </Link>

        <Link to="/app/courses" className="side__lang" style={{ "--lang-color": lang.color } as CSSProperties}>
          <span className="side__lang-flag">{lang.code}</span>
          <span className="side__lang-text">
            <strong>{lang.nativeName}</strong>
            <span>
              {user.level} · {lang.name}
            </span>
          </span>
          <Icon name="chevronRight" size={15} />
        </Link>

        <nav className="side__nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `side__link${isActive ? " side__link--active" : ""}`}
            >
              <Icon name={item.icon} size={17} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="side__bottom">
          <div className="side__streak">
            <div className="side__streak-main">
              <Icon name="flame" size={18} />
              <div>
                {streak} 天
                <small>{goalDone ? "今日目标已完成" : `还差 ${Math.max(0, user.dailyGoal - today)} XP`}</small>
              </div>
            </div>
            <Link to="/app/progress" aria-label="查看学习进度">
              <Icon name="chevronRight" size={15} />
            </Link>
          </div>
          <Link to="/app/profile" className="side__user">
            <Avatar name={user.name} size="sm" />
            <div className="side__user-text">
              <strong>{user.name}</strong>
              <span>{user.xp} XP</span>
            </div>
            <Icon name="chevronRight" size={14} />
          </Link>
        </div>
      </aside>

      <main className="shell">
        <Outlet />
      </main>

      <nav className="mobile-nav">
        {mobileItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/app"}
            className={({ isActive }) => `mobile-nav__link${isActive ? " mobile-nav__link--active" : ""}`}
          >
            <Icon name={item.icon} size={19} />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  eyebrow,
  actions,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="shell__top">
      <div>
        {eyebrow ? <div className="eyebrow" style={{ marginBottom: 10 }}>{eyebrow}</div> : null}
        <h1 className="shell__title">{title}</h1>
        {subtitle ? <p className="shell__sub">{subtitle}</p> : null}
      </div>
      {actions ? <div className="shell__actions">{actions}</div> : null}
    </header>
  );
}
