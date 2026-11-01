import { Link } from "react-router-dom";
import { useStore } from "../lib/store";
import { languageById, getUnits, getLessonsOfUnit } from "../data/curriculum";
import {
  aggregateSkills,
  completedLessons,
  goalLabels,
  languageProgressPct,
  recommendNext,
  unitProgressPct,
} from "../lib/learning";
import { computeStreak, dateKey, greeting, lastDayKeys, weekdayShort } from "../lib/utils";
import { PageHeader } from "../components/AppShell";
import { Meter, ProgressRing } from "../components/ui";
import { Icon } from "../components/Icon";

export function Dashboard() {
  const { user, state } = useStore();
  if (!user) return null;

  const lang = languageById[user.activeLang];
  const rec = recommendNext(user);
  const today = dateKey();
  const todayXp = user.progress[user.activeLang].activity[today]?.xp ?? 0;
  const goalPct = Math.min(100, Math.round((todayXp / user.dailyGoal) * 100));
  const streak = computeStreak(user.activeDays);
  const skills = aggregateSkills(user, user.activeLang);
  const week = lastDayKeys(7);
  const dayXp = week.map((key) =>
    (Object.keys(user.progress) as (keyof typeof user.progress)[]).reduce(
      (sum, code) => sum + (user.progress[code].activity[key]?.xp ?? 0),
      0,
    ),
  );
  const maxDay = Math.max(...dayXp, user.dailyGoal, 40);
  const activeUnits = getUnits(user.activeLang).filter((u) => Object.keys(user.progress[user.activeLang].records).length > 0);
  const visibleUnits = (activeUnits.length ? activeUnits : getUnits(user.activeLang).slice(0, 2)).slice(0, 3);
  const dateLabel = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "long" }).format(new Date());

  return (
    <>
      <PageHeader
        eyebrow={dateLabel}
        title={`${greeting()}，${user.name}`}
        subtitle={`${lang.nativeName} · ${user.level} ${goalLabels[user.goal].name}，今天还差 ${Math.max(0, user.dailyGoal - todayXp)} XP 完成目标。`}
        actions={
          <>
            <span className="chip chip--accent">
              <Icon name="flame" size={13} /> {streak} 天连胜
            </span>
            <span className="chip chip--line">{user.xp} XP</span>
          </>
        }
      />

      <div className="dash">
        <div className="dash__hero">
          <section className="path-card">
            <div>
              <span className="path-card__eyebrow">
                <i /> 今日路径
              </span>
              <h2 className="path-card__title">{rec.lesson.title}</h2>
              <p className="path-card__desc">
                {rec.unit.subtitle} · 已完成 {Object.keys(user.progress[user.activeLang].records).length} 节，路径按薄弱技能动态调整。
              </p>
              <div className="path-card__reasons">
                {rec.reasons.map((reason) => (
                  <span className="chip chip--dark" key={reason.label}>
                    {reason.label}
                  </span>
                ))}
              </div>
            </div>
            <div className="path-card__foot">
              <div className="path-card__meta">
                <div>
                  <strong>{rec.estimatedMinutes} 分钟</strong>
                  预计用时
                </div>
                <div>
                  <strong>+{rec.lesson.xp} XP</strong>
                  完成奖励
                </div>
                <div>
                  <strong>{unitProgressPct(user, rec.unit)}%</strong>
                  单元进度
                </div>
              </div>
              <Link className="btn btn--accent" to={`/learn/${rec.lesson.id}`}>
                开始学习 <Icon name="arrowRight" size={16} />
              </Link>
            </div>
          </section>

          <div className="mini-stack">
            <section className="goal-card">
              <ProgressRing value={goalPct} size={92} stroke={7}>
                <span className="ring__value">{todayXp}</span>
                <span className="ring__label">/ {user.dailyGoal} XP</span>
              </ProgressRing>
              <div className="goal-card__text">
                <strong>今日目标</strong>
                <p>{goalPct >= 100 ? "已完成，保持这个节奏。" : `完成 ${rec.lesson.type === "challenge" ? "一节挑战" : "一节课"}即可${goalPct >= 50 ? "达成" : "接近"}目标。`}</p>
                <small>{goalPct >= 100 ? "今日已达标" : `剩余 ${Math.max(0, user.dailyGoal - todayXp)} XP`}</small>
              </div>
            </section>

            <section className="streak-card">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div className="streak-card__big">
                  {streak}
                  <span>天连续学习</span>
                </div>
                <Icon name="flame" size={24} />
              </div>
              <div className="streak-card__days">
                {week.map((key) => (
                  <div key={key} className={`streak-card__day${user.activeDays.includes(key) ? " streak-card__day--done" : ""}`}>
                    {weekdayShort(key)}
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        <div className="dash__row">
          <section className="week-card">
            <div className="panel__head">
              <div>
                <div className="panel__title">本周节奏</div>
                <div className="panel__hint">最近 7 天累计 {dayXp.reduce((a, b) => a + b, 0)} XP</div>
              </div>
              <span className="chip chip--line">每日目标 {user.dailyGoal} XP</span>
            </div>
            <div className="bars">
              {week.map((key, index) => {
                const value = dayXp[index];
                return (
                  <div className="bars__col" key={key}>
                    <span className="bars__value">{value || ""}</span>
                    <div className="bars__track">
                      <div
                        className={`bars__fill${key === today ? " bars__fill--today" : ""}`}
                        style={{ height: `${Math.max(4, (value / maxDay) * 100)}%` }}
                      />
                    </div>
                    <span className={`bars__label${key === today ? " bars__label--today" : ""}`}>{weekdayShort(key)}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="skills-card">
            <div className="panel__head">
              <div>
                <div className="panel__title">技能分布</div>
                <div className="panel__hint">{lang.name} · 近 30 次练习正确率</div>
              </div>
              <Link to="/app/progress" className="link-btn">
                详情 <Icon name="arrowRight" size={13} />
              </Link>
            </div>
            {skills.map((skill) => (
              <div className="skill-line" key={skill.key}>
                <span className="skill-line__name">{skill.label}</span>
                <Meter value={skill.accuracy} tone={skill.accuracy < 70 ? "accent" : "sage"} />
                <span className="skill-line__val">{skill.attempts ? `${skill.accuracy}%` : "—"}</span>
              </div>
            ))}
            {rec.weak ? (
              <p className="small muted" style={{ marginTop: 14 }}>
                推荐引擎判断「{rec.weak.label}」为当前短板，已在路径中加入对应练习。
              </p>
            ) : null}
          </section>
        </div>

        <section className="resume-card">
          <div className="panel__head" style={{ paddingTop: 16 }}>
            <div>
              <div className="panel__title">继续学习</div>
              <div className="panel__hint">
                {lang.nativeName} · 已完成 {completedLessons(user, user.activeLang)} / {getUnits(user.activeLang).flatMap((u) => getLessonsOfUnit(u.id)).length} 节
              </div>
            </div>
            <Link to="/app/courses" className="link-btn">
              全部课程 <Icon name="arrowRight" size={13} />
            </Link>
          </div>
          <div className="resume-list">
            {visibleUnits.map((unit, index) => {
              const lessons = getLessonsOfUnit(unit.id);
              const nextId = lessons.find((l) => !user.progress[user.activeLang].records[l.id])?.id ?? lessons[lessons.length - 1].id;
              const progress = unitProgressPct(user, unit);
              return (
                <div className="resume-list__item" key={unit.id}>
                  <span className="resume-list__badge" style={{ background: lang.color }}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="resume-list__body">
                    <strong>{unit.title}</strong>
                    <span>
                      {unit.level} · {unit.subtitle}
                    </span>
                  </div>
                  <div className="resume-list__bar">
                    <Meter value={progress} tone={progress === 100 ? "sage" : "accent"} />
                  </div>
                  <span className="resume-list__pct">{progress}%</span>
                  <Link to={`/learn/${nextId}`} className="icon-btn" aria-label={`继续 ${unit.title}`}>
                    <Icon name="play" size={15} />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        <section className="resume-card" style={{ paddingBottom: 20 }}>
          <div className="panel__head" style={{ paddingTop: 16 }}>
            <div>
              <div className="panel__title">多语空间</div>
              <div className="panel__hint">同时学习多种语言，进度独立记录</div>
            </div>
            <span className="chip chip--line">社区 {state.posts.length} 条讨论</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 0 }}>
            {(["en", "ja", "ko"] as const).map((code) => {
              const meta = languageById[code];
              const done = completedLessons(user, code);
              return (
                <Link
                  key={code}
                  to="/app/courses"
                  className="lang-progress-row"
                  style={{ paddingRight: 20, cursor: "pointer" }}
                >
                  <span className="lang-progress-row__badge" style={{ background: meta.color }}>
                    {meta.code}
                  </span>
                  <div className="lang-progress-row__main">
                    <strong>{meta.nativeName}</strong>
                    <span>
                      {done} 节 · {languageProgressPct(user, code)}%
                    </span>
                  </div>
                  <Icon name="chevronRight" size={15} />
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
