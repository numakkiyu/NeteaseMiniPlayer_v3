import { useState, type CSSProperties } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import type { GoalId, LangId, LevelId } from "../types";
import { useStore } from "../lib/store";
import { languages } from "../data/curriculum";
import { goalLabels } from "../lib/learning";
import { Icon } from "../components/Icon";

const levelOptions: { id: LevelId; title: string; desc: string }[] = [
  { id: "A1", title: "从零开始 · A1", desc: "刚接触这门语言，需要打基础" },
  { id: "A2", title: "有基础 · A2", desc: "能应对简单日常，想更自然" },
  { id: "B1", title: "能交流 · B1", desc: "想练习职场表达与观点讨论" },
];

const goalOptions: { id: GoalId; title: string; desc: string }[] = [
  { id: "travel", title: "旅行沟通", desc: "问路、点单、酒店与交通" },
  { id: "career", title: "职场进阶", desc: "会议、邮件与协作表达" },
  { id: "exam", title: "考试准备", desc: "分级语法与听力专项" },
  { id: "culture", title: "文化兴趣", desc: "影视、音乐与日常表达" },
];

const dailyOptions = [
  { xp: 30, label: "轻松 15 分钟", desc: "每天约 1 节课" },
  { xp: 60, label: "标准 30 分钟", desc: "每天约 2 节课" },
  { xp: 100, label: "沉浸 45 分钟", desc: "每天约 3 节课" },
];

export function Onboarding() {
  const { user, onboard } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [lang, setLang] = useState<LangId>("en");
  const [level, setLevel] = useState<LevelId>("A1");
  const [goal, setGoal] = useState<GoalId>("travel");
  const [dailyGoal, setDailyGoal] = useState(60);

  if (!user) return <Navigate to="/" replace />;
  if (user.onboarded) return <Navigate to="/app" replace />;

  function finish() {
    onboard({ lang, level, goal, dailyGoal });
    navigate("/app");
  }

  return (
    <div className="onb">
      <div className="onb__top">
        <Link to="/" className="side__brand" style={{ padding: 0 }}>
          <Icon name="globe" size={22} />
          <span>Lingora</span>
        </Link>
        <div className="onb__steps" aria-label={`步骤 ${step + 1} / 3`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={`onb__step${i <= step ? " onb__step--on" : ""}`} />
          ))}
        </div>
      </div>

      {step === 0 ? (
        <section className="onb__body">
          <div className="eyebrow">STEP 01 · 选择语言</div>
          <h1 className="onb__title" style={{ marginTop: 14 }}>
            你想先打开哪一扇门？
          </h1>
          <p className="onb__lede">课程内容按语言独立记录，之后可以随时切换或同时学习。</p>
          <div className="onb__grid">
            {languages.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`lang-tile${lang === item.id ? " lang-tile--active" : ""}`}
                style={{ "--tile-color": item.color } as CSSProperties}
                onClick={() => setLang(item.id)}
              >
                <div className="lang-tile__bar" />
                <div className="lang-tile__native">{item.nativeName}</div>
                <div className="lang-tile__name">{item.name}</div>
                <div className="lang-tile__meta">{item.learners} 人在学</div>
              </button>
            ))}
          </div>
          <div className="onb__foot">
            <span className="small muted">随时可以在「个人中心」切换目标语言</span>
            <button className="btn btn--primary" onClick={() => setStep(1)}>
              下一步 <Icon name="arrowRight" size={16} />
            </button>
          </div>
        </section>
      ) : null}

      {step === 1 ? (
        <section className="onb__body">
          <div className="eyebrow">STEP 02 · 当前水平</div>
          <h1 className="onb__title" style={{ marginTop: 14 }}>
            从哪里开始更合适？
          </h1>
          <p className="onb__lede">选一个最接近的状态，路径会从对应级别展开，也可以随时调整。</p>
          <div className="onb__options">
            {levelOptions.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`opt${level === item.id ? " opt--active" : ""}`}
                onClick={() => setLevel(item.id)}
              >
                <strong>{item.title}</strong>
                <span>{item.desc}</span>
              </button>
            ))}
          </div>
          <div className="onb__foot">
            <button className="btn btn--ghost" onClick={() => setStep(0)}>
              <Icon name="arrowLeft" size={16} /> 上一步
            </button>
            <button className="btn btn--primary" onClick={() => setStep(2)}>
              下一步 <Icon name="arrowRight" size={16} />
            </button>
          </div>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="onb__body">
          <div className="eyebrow">STEP 03 · 学习目标</div>
          <h1 className="onb__title" style={{ marginTop: 14 }}>
            让路径服务于你的目标。
          </h1>
          <p className="onb__lede">推荐引擎会根据目标与薄弱技能调整练习顺序。</p>
          <div className="onb__options">
            {goalOptions.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`opt${goal === item.id ? " opt--active" : ""}`}
                onClick={() => setGoal(item.id)}
              >
                <strong>{item.title}</strong>
                <span>{item.desc}</span>
              </button>
            ))}
          </div>
          <div className="onb__lede" style={{ marginTop: 30 }}>每日学习量</div>
          <div className="onb__grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginTop: 12 }}>
            {dailyOptions.map((item) => (
              <button
                key={item.xp}
                type="button"
                className={`opt${dailyGoal === item.xp ? " opt--active" : ""}`}
                onClick={() => setDailyGoal(item.xp)}
              >
                <strong>{item.label}</strong>
                <span>{item.desc}</span>
              </button>
            ))}
          </div>
          <div className="onb__foot">
            <button className="btn btn--ghost" onClick={() => setStep(1)}>
              <Icon name="arrowLeft" size={16} /> 上一步
            </button>
            <button className="btn btn--accent" onClick={finish}>
              生成我的学习路径 <Icon name="spark" size={16} />
            </button>
          </div>
        </section>
      ) : null}

      <p className="small muted" style={{ marginTop: 40 }}>
        当前选择：{languages.find((l) => l.id === lang)?.nativeName} · {level} · {goalLabels[goal].name}
      </p>
    </div>
  );
}
