import { Link } from "react-router-dom";
import { useStore } from "../lib/store";
import { getUnitOfLesson, languageById, lessonsById } from "../data/curriculum";
import { aggregateSkills, completedLessons, languageProgressPct, weakestSkill } from "../lib/learning";
import { computeStreak, dateKey, lastDayKeys, relativeTime } from "../lib/utils";
import { PageHeader } from "../components/AppShell";
import { Meter, PanelHead, ProgressRing } from "../components/ui";
import { Icon } from "../components/Icon";
import type { LangId } from "../types";

export function ProgressPage() {
  const { user, switchLang } = useStore();
  if (!user) return null;

  const lang = languageById[user.activeLang];
  const streak = computeStreak(user.activeDays);
  const totalLessons = (Object.keys(user.progress) as LangId[]).reduce(
    (sum, code) => sum + Object.keys(user.progress[code].records).length,
    0,
  );
  const totalMinutes = (Object.keys(user.progress) as LangId[]).reduce(
    (sum, code) =>
      sum +
      Object.values(user.progress[code].activity).reduce((inner, day) => inner + day.minutes, 0),
    0,
  );
  const skills = aggregateSkills(user, user.activeLang);
  const weak = weakestSkill(user, user.activeLang);
  const heatDays = lastDayKeys(105);
  const heatXp = heatDays.map((key) =>
    (Object.keys(user.progress) as LangId[]).reduce((sum, code) => sum + (user.progress[code].activity[key]?.xp ?? 0), 0),
  );
  const weekGoal = user.dailyGoal * 7;
  const weekXp = lastDayKeys(7).reduce(
    (sum, key) =>
      sum +
      (Object.keys(user.progress) as LangId[]).reduce(
        (inner, code) => inner + (user.progress[code].activity[key]?.xp ?? 0),
        0,
      ),
    0,
  );

  const chartDays = lastDayKeys(14);
  const chartValues = chartDays.map((key) =>
    (Object.keys(user.progress) as LangId[]).reduce((sum, code) => sum + (user.progress[code].activity[key]?.xp ?? 0), 0),
  );
  const chartMax = Math.max(...chartValues, user.dailyGoal, 60);
  const chartWidth = 600;
  const chartHeight = 170;
  const points = chartValues.map((value, i) => ({
    x: 24 + (i / (chartValues.length - 1)) * (chartWidth - 48),
    y: chartHeight - 24 - (value / chartMax) * (chartHeight - 54),
    value,
  }));
  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${points[points.length - 1].x} ${chartHeight - 18} L${points[0].x} ${chartHeight - 18} Z`;

  const recent = (Object.keys(user.progress) as LangId[])
    .flatMap((code) =>
      Object.entries(user.progress[code].records).map(([id, record]) => ({ id, record, lang: code })),
    )
    .sort((a, b) => new Date(b.record.at).getTime() - new Date(a.record.at).getTime())
    .slice(0, 6);

  return (
    <>
      <PageHeader
        eyebrow="学习数据"
        title="学习进度"
        subtitle="所有语言的练习记录、技能正确率与连续学习节奏。"
        actions={
          <span className="chip chip--accent">
            <Icon name="flame" size={13} /> 连续 {streak} 天
          </span>
        }
      />

      <div className="stat-row">
        <div className="stat-cell">
          <div className="stat-cell__label">累计 XP</div>
          <div className="stat-cell__value">{user.xp}</div>
          <div className="stat-cell__note">跨语言累计</div>
        </div>
        <div className="stat-cell">
          <div className="stat-cell__label">连续学习</div>
          <div className="stat-cell__value">
            {streak}
            <span>天</span>
          </div>
          <div className="stat-cell__note">今天已学习 {user.progress[user.activeLang].activity[dateKey()]?.xp ?? 0} XP</div>
        </div>
        <div className="stat-cell">
          <div className="stat-cell__label">完成课程</div>
          <div className="stat-cell__value">
            {totalLessons}
            <span>节</span>
          </div>
          <div className="stat-cell__note">含复习与挑战</div>
        </div>
        <div className="stat-cell">
          <div className="stat-cell__label">学习时长</div>
          <div className="stat-cell__value">
            {Math.max(1, Math.round(totalMinutes / 60))}
            <span>小时</span>
          </div>
          <div className="stat-cell__note">累计练习 {totalMinutes} 分钟</div>
        </div>
      </div>

      <div className="progress-grid">
        <div style={{ display: "grid", gap: 18 }}>
          <section className="heatmap-card">
            <PanelHead
              title="学习热力"
              hint={`最近 15 周 · ${user.activeDays.length} 个学习日`}
              right={<span className="chip chip--line">每日 XP</span>}
            />
            <div className="heatmap">
              {heatDays.map((key, i) => {
                const xp = heatXp[i];
                const alpha = xp === 0 ? 0.055 : xp < 30 ? 0.16 : xp < 60 ? 0.32 : xp < 100 ? 0.6 : 1;
                return (
                  <div
                    key={key}
                    className="heatmap__cell"
                    title={`${key} · ${xp} XP`}
                    style={{ background: xp === 0 ? undefined : `rgba(216,73,43,${alpha})` }}
                  />
                );
              })}
            </div>
            <div className="heatmap__legend">
              <span>少</span>
              <i style={{ background: "rgba(23,19,15,0.055)" }} />
              <i style={{ background: "rgba(216,73,43,0.16)" }} />
              <i style={{ background: "rgba(216,73,43,0.32)" }} />
              <i style={{ background: "rgba(216,73,43,0.6)" }} />
              <i style={{ background: "rgb(216,73,43)" }} />
              <span>多</span>
            </div>
          </section>

          <section className="chart-card">
            <PanelHead
              title="每日 XP 趋势"
              hint="最近 14 天 · 全部语言"
              right={<span className="chip chip--line">目标 {user.dailyGoal} XP</span>}
            />
            <div className="chart-wrap">
              <svg className="chart-svg" viewBox={`0 0 ${chartWidth} ${chartHeight}`} role="img" aria-label="每日 XP 趋势">
                <defs>
                  <linearGradient id="xpArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(216,73,43,0.24)" />
                    <stop offset="100%" stopColor="rgba(216,73,43,0)" />
                  </linearGradient>
                </defs>
                {[0, 0.5, 1].map((ratio) => (
                  <line
                    key={ratio}
                    x1={24}
                    x2={chartWidth - 24}
                    y1={chartHeight - 24 - ratio * (chartHeight - 54)}
                    y2={chartHeight - 24 - ratio * (chartHeight - 54)}
                    stroke="rgba(23,19,15,0.08)"
                    strokeDasharray="3 5"
                  />
                ))}
                <path d={areaPath} fill="url(#xpArea)" />
                <path d={linePath} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />
                {points.map((p, i) => (
                  <g key={i}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={i === points.length - 1 ? 4.5 : 2.6}
                      fill={i === points.length - 1 ? "var(--accent)" : "var(--paper)"}
                      stroke="var(--accent)"
                      strokeWidth="1.4"
                    />
                    {i === points.length - 1 ? (
                      <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="10" fill="var(--accent-deep)" fontWeight="600">
                        {p.value}
                      </text>
                    ) : null}
                  </g>
                ))}
              </svg>
              <div className="chart-legend">
                <span>
                  <i style={{ background: "var(--accent)" }} /> 每日获得 XP
                </span>
                <span>
                  <i style={{ background: "rgba(23,19,15,0.18)" }} /> 每日目标 {user.dailyGoal}
                </span>
              </div>
            </div>
          </section>

          <section className="activity-card">
            <PanelHead title="最近学习" hint="按时间倒序" right={<Link className="link-btn" to="/app/courses">去课程 <Icon name="arrowRight" size={13} /></Link>} />
            <div className="activity-list">
              {recent.length ? (
                recent.map((item) => {
                  const lesson = lessonsById[item.id];
                  const unit = getUnitOfLesson(item.id);
                  return (
                    <div className="activity-item" key={`${item.lang}-${item.id}-${item.record.at}`}>
                      <span className="activity-item__dot" />
                      <div className="activity-item__body">
                        <span style={{ display: "inline", color: "var(--muted-2)" }}>
                          {languageById[item.lang].code} · {unit?.title} · {unit?.level}
                        </span>
                        <strong style={{ display: "block", fontWeight: 500 }}>
                          {lesson ? lesson.title.split(" · ")[1] ?? lesson.title : item.id} · {item.record.score} 分
                        </strong>
                      </div>
                      <span className="activity-item__xp">+{item.record.xp} XP</span>
                      <span className="small muted" style={{ minWidth: 62, textAlign: "right" }}>
                        {relativeTime(item.record.at)}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="empty-note">还没有学习记录，从今日路径开始吧。</div>
              )}
            </div>
          </section>
        </div>

        <div style={{ display: "grid", gap: 18 }}>
          <section className="skill-card">
            <PanelHead
              title="技能正确率"
              hint={`${lang.nativeName} · 全部练习`}
              right={
                <ProgressRing value={weak ? weak.accuracy : 0} size={54} stroke={4} color={lang.color}>
                  <span className="ring__value" style={{ fontSize: 13 }}>{weak ? weak.accuracy : 0}%</span>
                </ProgressRing>
              }
            />
            {skills.map((skill) => (
              <div className="skill-line" key={skill.key}>
                <span className="skill-line__name">{skill.label}</span>
                <Meter value={skill.accuracy} tone={skill.accuracy < 70 ? "accent" : "sage"} />
                <span className="skill-line__val">{skill.attempts ? `${skill.accuracy}%` : "—"}</span>
              </div>
            ))}
            <p className="small muted" style={{ marginTop: 14 }}>
              {weak
                ? `当前最需要加强的是「${weak.label}」，共练习 ${weak.attempts} 题，正确率 ${weak.accuracy}%。`
                : "完成更多练习后，这里会给出技能短板分析。"}
            </p>
            <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
              <Link to="/app/courses" className="btn btn--quiet btn--sm">
                <Icon name="target" size={14} /> 去专项练习
              </Link>
            </div>
          </section>

          <section className="lang-card">
            <PanelHead title="多语进度" hint="切换查看对应课程" />
            {(["en", "ja", "ko"] as LangId[]).map((code) => {
              const meta = languageById[code];
              return (
                <Link
                  key={code}
                  to="/app/courses"
                  className="lang-progress-row"
                  style={{ padding: "12px 0" }}
                  onClick={() => switchLang(code)}
                >
                  <span className="lang-progress-row__badge" style={{ background: meta.color }}>
                    {meta.code}
                  </span>
                  <div className="lang-progress-row__main">
                    <strong>{meta.nativeName}</strong>
                    <span>
                      {completedLessons(user, code)} 节 · 连续 {computeStreak(user.activeDays)} 天
                    </span>
                  </div>
                  <div style={{ width: 70 }}>
                    <Meter value={languageProgressPct(user, code)} tone="sage" />
                  </div>
                  <span className="lang-progress-row__pct">{languageProgressPct(user, code)}%</span>
                </Link>
              );
            })}
          </section>

          <section className="side-panel" style={{ background: "var(--dark)", color: "var(--cream)" }}>
            <div className="challenge__label">本周目标</div>
            <h4 className="serif" style={{ fontSize: 22, marginTop: 10 }}>
              {user.dailyGoal * 7} XP
            </h4>
            <p style={{ fontSize: 12, color: "rgba(244,237,225,0.6)", marginTop: 8, lineHeight: 1.6 }}>
              保持每日 {user.dailyGoal} XP 的节奏，本周即可完成整单元的学习与挑战。
            </p>
            <div style={{ marginTop: 16 }}>
              <Meter value={Math.min(100, (weekXp / weekGoal) * 100)} tone="accent" />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "rgba(244,237,225,0.5)", marginTop: 6 }}>
                <span>本周累计</span>
                <span>
                  {weekXp} / {weekGoal}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
