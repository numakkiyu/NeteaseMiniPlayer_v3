import { useState, type CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../lib/store";
import { getLessonsOfUnit, getUnits, languageById, languages } from "../data/curriculum";
import type { LangId, LessonType, Unit } from "../types";
import { completedLessons, isLessonDoneByLang, isLessonUnlocked, languageProgressPct, unitProgressPct } from "../lib/learning";
import { PageHeader } from "../components/AppShell";
import { Meter, ProgressRing } from "../components/ui";
import { Icon, type IconName } from "../components/Icon";
import { goalLabels } from "../lib/learning";

const typeIcons: Record<LessonType, IconName> = {
  vocab: "book",
  grammar: "edit",
  listening: "headphones",
  speaking: "mic",
  challenge: "trophy",
};

const typeLabels: Record<LessonType, string> = {
  vocab: "词汇",
  grammar: "语法",
  listening: "听力",
  speaking: "口语",
  challenge: "挑战",
};

export function Courses({ initialLang }: { initialLang?: LangId }) {
  const { user, switchLang } = useStore();
  const navigate = useNavigate();
  const [langOverride, setLangOverride] = useState<LangId | null>(null);
  if (!user) return null;

  const langId = initialLang ?? langOverride ?? user.activeLang;
  const lang = languageById[langId];
  const langUnits = getUnits(langId);
  const nextLessonId = langUnits
    .flatMap((u) => getLessonsOfUnit(u.id))
    .find((l) => !user.progress[langId].records[l.id] && isLessonUnlocked(user, l))?.id;

  const defaultUnit = langUnits.find((u) => getLessonsOfUnit(u.id).some((l) => l.id === nextLessonId))?.id ?? langUnits[0].id;
  const [openUnit, setOpenUnit] = useState<string | null>(defaultUnit);

  function selectLanguage(code: LangId) {
    setLangOverride(code);
    switchLang(code);
    const target = getUnits(code)
      .flatMap((u) => getLessonsOfUnit(u.id))
      .find((l) => !user.progress[code].records[l.id] && isLessonUnlocked(user, l));
    setOpenUnit(target?.unitId ?? getUnits(code)[0].id);
  }

  function lessonState(unit: Unit, lessonId: string) {
    const lesson = getLessonsOfUnit(unit.id).find((l) => l.id === lessonId)!;
    if (isLessonDoneByLang(user, lesson)) return "done";
    if (isLessonUnlocked(user, lesson)) return "open";
    return "locked";
  }

  return (
    <>
      <PageHeader
        eyebrow="分级课程体系"
        title="课程库"
        subtitle="A1 到 B1 三级课程，每个单元包含词汇、语法、听力、口语与综合挑战。"
        actions={
          <span className="chip chip--line">
            <Icon name="layers" size={13} /> {languages.length} 种语言
          </span>
        }
      />

      <div className="courses">
        <div className="course-switch">
          {languages.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`lang-pill${langId === item.id ? " lang-pill--active" : ""}`}
              onClick={() => selectLanguage(item.id)}
            >
              <span className="lang-pill__flag" style={{ background: item.color }}>
                {item.code}
              </span>
              {item.nativeName} · {item.name}
            </button>
          ))}
        </div>

        <section className="course-banner" style={{ "--lang-color": lang.color } as CSSProperties}>
          <span className="course-banner__native">{lang.nativeName}</span>
          <div className="course-banner__text">
            <div className="eyebrow" style={{ color: lang.color }}>
              {lang.code} · {lang.name}
            </div>
            <h2 className="course-banner__title">{lang.nativeName} 分级路径</h2>
            <p className="small muted" style={{ marginTop: 8, maxWidth: 520 }}>
              {lang.tagline}
            </p>
            <div className="course-banner__meta">
              <span>{langUnits.length} 个单元</span>
              <span>{langUnits.reduce((sum, u) => sum + getLessonsOfUnit(u.id).length, 0)} 节课</span>
              <span>已完成 {completedLessons(user, langId)} 节</span>
              <span>目标 · {goalLabels[user.goal].name}</span>
            </div>
          </div>
          <div className="course-banner__ring">
            <ProgressRing value={languageProgressPct(user, langId)} size={104} stroke={7} color={lang.color}>
              <span className="ring__value">{languageProgressPct(user, langId)}%</span>
              <span className="ring__label">整体进度</span>
            </ProgressRing>
          </div>
        </section>

        {(["A1", "A2", "B1"] as const).map((level) => {
          const levelUnits = langUnits.filter((u) => u.level === level);
          if (!levelUnits.length) return null;
          const lessons = levelUnits.flatMap((u) => getLessonsOfUnit(u.id));
          const done = lessons.filter((l) => user.progress[langId].records[l.id]).length;
          return (
            <div className="level-block" key={level}>
              <div className="level-head">
                <span className="level-head__code">{level}</span>
                <span className="level-head__name">
                  {level === "A1" ? "入门" : level === "A2" ? "进阶" : "独立"}
                </span>
                <span className="level-head__desc">
                  {level === "A1" ? "建立日常表达的基本框架" : level === "A2" ? "应对旅行与生活场景" : "职场沟通与观点表达"}
                </span>
                <span className="level-head__line" />
                <span className="level-head__count">
                  {done}/{lessons.length} 已完成
                </span>
              </div>

              {levelUnits.map((unit) => {
                const unitLessons = getLessonsOfUnit(unit.id);
                const index = langUnits.findIndex((u) => u.id === unit.id) + 1;
                const progress = unitProgressPct(user, unit);
                const open = openUnit === unit.id;
                return (
                  <div className={`unit${open ? " unit--open" : ""}`} key={unit.id}>
                    <button
                      type="button"
                      className="unit__head"
                      onClick={() => setOpenUnit(open ? null : unit.id)}
                      aria-expanded={open}
                    >
                      <span className="unit__index">{String(index).padStart(2, "0")}</span>
                      <span className="unit__main">
                        <span className="unit__title-row">
                          <span className="unit__title">{unit.title}</span>
                          {progress === 100 ? <span className="chip chip--sage">已完成</span> : null}
                          <span className="chip chip--line">{unit.theme}</span>
                        </span>
                        <span className="unit__sub">{unit.subtitle}</span>
                      </span>
                      <span className="unit__side">
                        <span className="unit__pct">{progress}%</span>
                        <div style={{ width: 84 }}>
                          <Meter value={progress} tone={progress === 100 ? "sage" : "accent"} />
                        </div>
                        <span className="unit__chev">
                          <Icon name="chevronDown" size={16} />
                        </span>
                      </span>
                    </button>

                    {open ? (
                      <div className="unit__body">
                        {unitLessons.map((lesson) => {
                          const state = lessonState(unit, lesson.id);
                          const record = user.progress[langId].records[lesson.id];
                          return (
                            <div className={`lesson-row${state === "done" ? " lesson-row--done" : ""}${state === "open" ? " lesson-row--next" : ""}${state === "locked" ? " lesson-row--locked" : ""}`} key={lesson.id}>
                              <span className="lesson-row__icon">
                                <Icon name={state === "locked" ? "lock" : typeIcons[lesson.type]} size={17} />
                              </span>
                              <div className="lesson-row__body">
                                <div className="lesson-row__title">{typeLabels[lesson.type]}</div>
                                <div className="lesson-row__meta">
                                  <span>{lesson.minutes} 分钟</span>
                                  <span>+{lesson.xp} XP</span>
                                  {record ? <span>最高 {record.score} 分</span> : null}
                                  {state === "locked" ? <span>先完成上一节</span> : null}
                                </div>
                              </div>
                              <div className="lesson-row__action">
                                {state === "done" ? (
                                  <Link className="link-btn" to={`/learn/${lesson.id}`}>
                                    复习 <Icon name="arrowRight" size={13} />
                                  </Link>
                                ) : state === "open" ? (
                                  <Link className="btn btn--accent btn--sm" to={`/learn/${lesson.id}`}>
                                    开始
                                  </Link>
                                ) : (
                                  <span className="chip chip--line">锁定</span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                        {progress === 100 ? (
                          <div style={{ padding: "12px 0 4px", display: "flex", justifyContent: "flex-end" }}>
                            <button
                              className="link-btn"
                              onClick={() => navigate(`/learn/${unitLessons[unitLessons.length - 1].id}`)}
                            >
                              重做单元挑战 <Icon name="arrowRight" size={13} />
                            </button>
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </>
  );
}
