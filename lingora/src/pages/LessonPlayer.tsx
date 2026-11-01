import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import type { GrammarPoint, GrammarQuestion, Lesson, ListeningItem, SkillKey, SkillStat, SpeakingItem, Unit, VocabEntry } from "../types";
import { getLanguageLessons, getUnitOfLesson, languageById, lessonsById } from "../data/curriculum";
import { useStore } from "../lib/store";
import { evaluateSpeech, listenOnce, recognitionSupported, speak, ttsSupported, type SpeakEvaluation } from "../lib/speech";
import { Icon } from "../components/Icon";

type Step =
  | { kind: "vocab"; vocab: VocabEntry; index: number }
  | { kind: "grammar"; point: GrammarPoint; question: GrammarQuestion }
  | { kind: "listening"; item: ListeningItem; question: ListeningItem["questions"][number] }
  | { kind: "speaking"; item: SpeakingItem }
  | { kind: "mcq"; prompt: string; options: string[]; answer: number; explanation: string };

function buildSteps(lesson: Lesson, unit: Unit): Step[] {
  switch (lesson.type) {
    case "vocab":
      return unit.vocab.map((vocab, index) => ({ kind: "vocab", vocab, index }));
    case "grammar":
      return unit.grammar.flatMap((point) => point.questions.map((question) => ({ kind: "grammar", point, question })));
    case "listening":
      return unit.listening.flatMap((item) => item.questions.map((question) => ({ kind: "listening", item, question })));
    case "speaking":
      return unit.speaking.map((item) => ({ kind: "speaking", item }));
    case "challenge": {
      const steps: Step[] = [];
      unit.grammar.slice(0, 2).forEach((point) => steps.push({ kind: "grammar", point, question: point.questions[0] }));
      unit.listening.slice(0, 2).forEach((item) => steps.push({ kind: "listening", item, question: item.questions[0] }));
      unit.vocab.slice(0, 2).forEach((vocab, idx) => {
        const others = unit.vocab.filter((v) => v.word !== vocab.word).slice(0, 3).map((v) => v.meaning);
        const answer = idx % 4;
        const options = [...others];
        options.splice(answer, 0, vocab.meaning);
        steps.push({
          kind: "mcq",
          prompt: `「${vocab.word}」最接近的意思是？`,
          options,
          answer,
          explanation: `${vocab.word} · ${vocab.meaning}。例句：${vocab.example}`,
        });
      });
      return steps;
    }
    default:
      return [];
  }
}

function stepSkill(step: Step, lessonType: Lesson["type"]): SkillKey {
  if (step.kind === "vocab" || step.kind === "mcq") return "vocab";
  if (step.kind === "grammar") return "grammar";
  if (step.kind === "listening") return "listening";
  if (step.kind === "speaking") return "speaking";
  return lessonType === "challenge" ? "vocab" : "grammar";
}

const stepLabels = ["词汇", "语法", "听力", "跟读", "挑战"];

function stepLabel(step: Step, index: number): string {
  if (step.kind === "vocab") return `词卡 ${index + 1}`;
  if (step.kind === "grammar") return `语法 ${index + 1}`;
  if (step.kind === "listening") return `听力 ${index + 1}`;
  if (step.kind === "speaking") return `跟读 ${index + 1}`;
  return `题目 ${index + 1}`;
}

interface Summary {
  score: number;
  correct: number;
  total: number;
  xp: number;
  minutes: number;
  newBadges: string[];
}

export function LessonPlayer() {
  const { lessonId } = useParams();
  const { user, completeLesson } = useStore();
  const lesson = lessonId ? lessonsById[lessonId] : undefined;
  const unit = lesson ? getUnitOfLesson(lesson.id) : undefined;
  const steps = useMemo(() => (lesson && unit ? buildSteps(lesson, unit) : []), [lesson, unit]);

  const [index, setIndex] = useState(0);
  const [points, setPoints] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [evaluation, setEvaluation] = useState<SpeakEvaluation | null>(null);
  const [recording, setRecording] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState<Summary | null>(null);
  const statsRef = useRef<Partial<Record<SkillKey, SkillStat>>>({});
  const startRef = useRef(Date.now());
  const stopRef = useRef<null | (() => void)>(null);
  const fallbackTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      stopRef.current?.();
      if (fallbackTimer.current) window.clearTimeout(fallbackTimer.current);
      if (ttsSupported()) window.speechSynthesis.cancel();
    };
  }, []);

  if (!user) return <Navigate to="/" replace />;
  if (!lesson || !unit || !steps.length) return <Navigate to="/app/courses" replace />;

  const lang = languageById[lesson.lang];
  const current = steps[index];
  const skill = stepSkill(current, lesson.type);

  function addStat(key: SkillKey, accuracy: number) {
    const prev = statsRef.current[key] ?? { attempts: 0, correct: 0 };
    statsRef.current[key] = { attempts: prev.attempts + 1, correct: prev.correct + (accuracy >= 0.7 ? 1 : 0) };
  }

  function next(accuracy: number, withStat = true) {
    if (withStat) addStat(skill, accuracy);
    const nextPoints = [...points, accuracy];
    setPoints(nextPoints);
    if (index >= steps.length - 1) {
      finish(nextPoints);
      return;
    }
    setIndex(index + 1);
    setSelected(null);
    setAnswered(false);
    setRevealed(false);
    setEvaluation(null);
    setError("");
  }

  function finish(finalPoints: number[]) {
    if (summary) return;
    const score = Math.round((finalPoints.reduce((sum, p) => sum + p, 0) / Math.max(1, finalPoints.length)) * 100);
    const correct = finalPoints.filter((p) => p >= 0.7).length;
    const minutes = Math.max(1, Math.round((Date.now() - startRef.current) / 60000));
    const result = completeLesson({
      lessonId: lesson!.id,
      lang: lesson!.lang,
      type: lesson!.type,
      correct,
      total: finalPoints.length,
      score,
      xp: lesson!.xp,
      minutes,
      skills: { ...statsRef.current },
    });
    setSummary({ score, correct, total: finalPoints.length, xp: lesson!.xp, minutes, newBadges: result.newBadges.map((b) => b.name) });
  }

  function answerQuestion(option: number, correctIndex: number, kindSkill: SkillKey = skill) {
    if (answered) return;
    setSelected(option);
    setAnswered(true);
    addStat(kindSkill, option === correctIndex ? 1 : 0);
  }

  function continueQuestion(correctIndex: number, chosen: number | null) {
    next(chosen === correctIndex ? 1 : 0, false);
  }

  function startListening() {
    if (!ttsSupported()) {
      setError("当前浏览器不支持语音合成，请阅读原文。");
      return;
    }
    setPlaying(true);
    void speak(current.kind === "listening" ? current.item.transcript : "", lesson.lang, 0.92).then(() => setPlaying(false));
  }

  function playSlow() {
    if (!ttsSupported()) return;
    setPlaying(true);
    void speak(current.kind === "listening" ? current.item.transcript : "", lesson.lang, 0.62).then(() => setPlaying(false));
  }

  function runRecognition() {
    if (!current || current.kind !== "speaking" || recording) return;
    setError("");
    setEvaluation(null);
    setRecording(true);
    const phrase = current.item.text;
    const stop = listenOnce(lesson.lang, {
      onResult: (transcript) => {
        const result = evaluateSpeech(phrase, transcript, lesson.lang);
        setEvaluation(result);
        setRecording(false);
        addStat("speaking", result.score / 100);
      },
      onError: (err) => {
        setRecording(false);
        if (err === "not-allowed" || err === "audio-capture") {
          setError("麦克风不可用，可使用下方的模拟跟读继续。");
        } else {
          setError("没有听清，请再试一次。");
        }
      },
      onEnd: () => setRecording(false),
    });
    if (!stop) {
      setRecording(false);
      fallbackTimer.current = window.setTimeout(() => {
        setEvaluation({ score: 82, heard: "（模拟评分：未检测到麦克风）", tokens: [], matched: 0, total: 0 });
        setRecording(false);
        addStat("speaking", 0.82);
      }, 2000);
      return;
    }
    stopRef.current = stop;
  }

  function manualSpeaking() {
    setEvaluation({ score: 82, heard: "（已按完成记录，本机未接入麦克风）", tokens: [], matched: 0, total: 0 });
    addStat("speaking", 0.82);
  }

  if (summary) {
    const ordered = getLanguageLessons(lesson.lang);
    const currentIndex = ordered.findIndex((l) => l.id === lesson.id);
    const nextLesson =
      ordered.slice(currentIndex + 1).find((l) => !user.progress[lesson.lang].records[l.id]) ?? ordered[currentIndex + 1];
    return (
      <div className="lesson">
        <div className="lesson__top">
          <Link to="/app/courses" className="lesson__close">
            <Icon name="x" size={16} /> 退出
          </Link>
          <div className="small muted">{lesson.title}</div>
          <span className="lesson__xptag">+{summary.xp} XP</span>
        </div>
        <div className="finish" style={{ padding: "0 20px 60px" }}>
          <div className="finish__mark">
            <Icon name="check" size={30} strokeWidth={2} />
          </div>
          <h1 className="finish__title">{summary.score >= 90 ? "完美通关" : summary.score >= 75 ? "顺利完成" : "完成练习"}</h1>
          <p className="finish__sub">
            {summary.score >= 90
              ? "这一次几乎无懈可击，继续把语感带到真实场景里。"
              : summary.score >= 75
                ? "节奏不错，错题已计入路径推荐，下次会更聚焦。"
                : "先完成再完美，复习提示已放进明天的路径里。"}
          </p>
          <div className="finish__stats">
            <div className="finish__stat">
              <strong>{summary.score}%</strong>
              <span>正确率</span>
            </div>
            <div className="finish__stat">
              <strong>
                {summary.correct}/{summary.total}
              </strong>
              <span>答对题数</span>
            </div>
            <div className="finish__stat">
              <strong>+{summary.xp}</strong>
              <span>获得 XP</span>
            </div>
            <div className="finish__stat">
              <strong>{summary.minutes}</strong>
              <span>分钟</span>
            </div>
          </div>
          {summary.newBadges.length ? (
            <p className="small" style={{ marginTop: 20, color: "var(--accent-deep)" }}>
              解锁徽章：{summary.newBadges.join(" · ")}
            </p>
          ) : null}
          <div className="finish__actions">
            {nextLesson ? (
              <Link className="btn btn--accent btn--lg" to={`/learn/${nextLesson.id}`}>
                继续下一节 <Icon name="arrowRight" size={16} />
              </Link>
            ) : null}
            <Link className="btn btn--ghost btn--lg" to="/app/courses">
              返回课程库
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const progressDots = steps.map((_, i) => (
    <span key={i} className={`lesson__step-dot${i < index ? " lesson__step-dot--done" : ""}${i === index ? " lesson__step-dot--current" : ""}`} />
  ));

  return (
    <div className="lesson">
      <div className="lesson__top">
        <Link to="/app/courses" className="lesson__close">
          <Icon name="arrowLeft" size={16} />
          <span>退出</span>
        </Link>
        <div className="lesson__steps">{progressDots}</div>
        <span className="lesson__xptag">
          <Icon name="bolt" size={14} /> +{lesson.xp} XP
        </span>
      </div>

      <div className="lesson__body">
        <aside className="lesson__rail">
          <div className="rail__lang">
            <span className="rail__flag" style={{ background: lang.color }}>
              {lang.code}
            </span>
            <div>
              <strong>{unit.title}</strong>
              <span>{unit.level} · {unit.subtitle}</span>
            </div>
          </div>
          <div className="rail__list">
            {steps.map((step, i) => (
              <div
                key={i}
                className={`rail__item${i < index ? " rail__item--done" : ""}${i === index ? " rail__item--current" : ""}`}
              >
                <span className="rail__bullet">{i < index ? <Icon name="check" size={10} strokeWidth={2.4} /> : i + 1}</span>
                {stepLabel(step, i)}
              </div>
            ))}
          </div>
          <div className="rail__note">
            提示：每种练习都会记录正确率，路径推荐会据此调整。退出不会保存本节进度。
          </div>
        </aside>

        <main className="lesson__stage">
          <div className="stage__kicker">
            <i /> {stepLabels[Math.min(lesson.order, 4)]} · {unit.title}
          </div>

          {current.kind === "vocab" ? (
            <>
              <h2 className="stage__title">先回忆，再翻面。</h2>
              <p className="stage__hint">看到词先在心里说出意思，再点击卡片核对。</p>
              <div className="vocab" key={current.vocab.word} onClick={() => !revealed && setRevealed(true)}>
                <div>
                  <div className="vocab__top">
                    <span className="vocab__count">
                      {current.index + 1} / {unit.vocab.length}
                    </span>
                    <span className="vocab__pos">{current.vocab.pos}</span>
                  </div>
                  <div className="vocab__word">{current.vocab.word}</div>
                  {current.vocab.reading ? <div className="vocab__reading">{current.vocab.reading}</div> : null}
                  {revealed ? (
                    <div className="vocab__reveal">
                      <div className="vocab__meaning">{current.vocab.meaning}</div>
                      <div className="vocab__example">{current.vocab.example}</div>
                      <div className="vocab__example-cn">{current.vocab.exampleCn}</div>
                    </div>
                  ) : (
                    <div className="vocab__hint" style={{ marginTop: 24 }}>
                      点击卡片显示释义与例句
                    </div>
                  )}
                </div>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <button
                      type="button"
                      className="speak-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        void speak(current.vocab.word, lesson.lang, 0.9);
                      }}
                    >
                      <Icon name="volume" size={15} /> 发音
                    </button>
                  </div>
                  {revealed ? (
                    <div className="vocab__foot">
                      <button className="rate-btn" onClick={() => next(0)}>
                        <Icon name="x" size={15} /> 还不熟
                      </button>
                      <button className="rate-btn rate-btn--know" onClick={() => next(1)}>
                        <Icon name="check" size={15} /> 记住了
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            </>
          ) : null}

          {current.kind === "grammar" ? (
            <>
              <h2 className="stage__title">选择最自然的表达。</h2>
              <p className="stage__hint">
                {current.point.title} · {current.point.explain}
              </p>
              <QuizBody
                key={`${index}-${current.question.stem}`}
                prompt={current.question.stem}
                options={current.question.options}
                answer={current.question.answer}
                selected={selected}
                answered={answered}
                onSelect={(option) => answerQuestion(option, current.question.answer, "grammar")}
                onContinue={() => continueQuestion(current.question.answer, selected)}
                explanation={current.question.explanation}
              />
            </>
          ) : null}

          {current.kind === "mcq" ? (
            <>
              <h2 className="stage__title">挑战：快速辨认。</h2>
              <p className="stage__hint">把释义和词形对应起来，限时不必紧张，准确优先。</p>
              <QuizBody
                key={`${index}-${current.prompt}`}
                prompt={current.prompt}
                options={current.options}
                answer={current.answer}
                selected={selected}
                answered={answered}
                onSelect={(option) => answerQuestion(option, current.answer, "vocab")}
                onContinue={() => continueQuestion(current.answer, selected)}
                explanation={current.explanation}
              />
            </>
          ) : null}

          {current.kind === "listening" ? (
            <>
              <h2 className="stage__title">先听，再看选项。</h2>
              <p className="stage__hint">可先播放一次原速，再使用 0.6 倍慢速精听。</p>
              <div className="listen">
                <div className="listen__board">
                  <button
                    type="button"
                    className={`audio-orb${playing ? " audio-orb--playing" : ""}`}
                    onClick={startListening}
                    aria-label="播放音频"
                  >
                    {playing ? (
                      <span className="sound-bars">
                        {[0, 1, 2, 3, 4].map((i) => (
                          <i key={i} style={{ animationDelay: `${i * 0.12}s` }} />
                        ))}
                      </span>
                    ) : (
                      <Icon name="play" size={30} />
                    )}
                  </button>
                  <div className="listen__controls">
                    <button type="button" className="btn btn--quiet btn--sm" onClick={startListening}>
                      <Icon name="volume" size={14} /> 播放
                    </button>
                    <button type="button" className="btn btn--quiet btn--sm" onClick={playSlow}>
                      0.6× 慢速
                    </button>
                  </div>
                  {answered ? (
                    <div className="listen__transcript">
                      {current.item.transcript}
                      <span>{current.item.translation}</span>
                    </div>
                  ) : (
                    <span className="small muted">原文将在答题后显示</span>
                  )}
                </div>
                <QuizBody
                  key={`${index}-${current.question.q}`}
                  prompt={current.question.q}
                  options={current.question.options}
                  answer={current.question.answer}
                  selected={selected}
                  answered={answered}
                  onSelect={(option) => answerQuestion(option, current.question.answer, "listening")}
                  onContinue={() => continueQuestion(current.question.answer, selected)}
                  explanation={`原文：${current.item.transcript}`}
                  compact
                />
              </div>
            </>
          ) : null}

          {current.kind === "speaking" ? (
            <>
              <h2 className="stage__title">跟着说，直到自然。</h2>
              <p className="stage__hint">先听示范，再按住麦克风跟读。评分按关键词覆盖率计算。</p>
              <div className="speak">
                <div className="speak__target">{current.item.text}</div>
                {current.item.reading ? <div className="speak__hint">{current.item.reading}</div> : null}
                <div className="speak__trans">{current.item.translation}</div>
                {current.item.tip ? <div className="speak__hint">{current.item.tip}</div> : null}

                <div className="mic-wrap">
                  <button
                    type="button"
                    className={`mic-orb${recording ? " mic-orb--rec" : ""}`}
                    onClick={runRecognition}
                    aria-label="开始跟读"
                  >
                    <Icon name="mic" size={32} />
                  </button>
                  {recording ? (
                    <span className="record-wave">
                      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                        <i key={i} style={{ height: 10 + (i % 4) * 6, animationDelay: `${i * 0.09}s` }} />
                      ))}
                    </span>
                  ) : (
                    <span className="small muted">{recognitionSupported() ? "点击开始跟读" : "点击开始模拟跟读"}</span>
                  )}
                </div>

                {evaluation ? (
                  <div className="speak__result">
                    <div className="score-line">
                      <span className="score-line__num">{evaluation.score}</span>
                      <div className="score-line__text">
                        <strong>{evaluation.score >= 80 ? "很接近原声" : evaluation.score >= 60 ? "基本清楚" : "再慢一点，注意连读"}</strong>
                        <span>{evaluation.heard || "未识别到语音"}</span>
                      </div>
                    </div>
                    {evaluation.tokens.length ? (
                      <div className="token-line">
                        {evaluation.tokens.map((token, i) => (
                          <span key={i} className={`token${token.matched ? "" : " token--miss"}`}>
                            {token.text}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {!evaluation ? (
                  <button type="button" className="btn btn--quiet btn--sm" style={{ marginTop: 18 }} onClick={() => void speak(current.item.text, lesson.lang, 0.85)}>
                    <Icon name="volume" size={14} /> 听示范
                  </button>
                ) : null}

                {!evaluation && !recognitionSupported() ? (
                  <p className="speak__fallback">
                    当前浏览器未提供语音识别权限，可点击下方按钮记录本次跟读；语音能力在支持的浏览器中会自动启用。
                  </p>
                ) : null}

                {error ? <p className="small" style={{ color: "var(--accent-deep)", marginTop: 12 }}>{error}</p> : null}

                <div className="stage__footer" style={{ width: "100%" }}>
                  <div>
                    {!evaluation ? (
                      <button type="button" className="link-btn" onClick={manualSpeaking}>
                        完成跟读（模拟评分）
                      </button>
                    ) : null}
                  </div>
                  <div className="stage__footer-right">
                    <button className="btn btn--primary" disabled={!evaluation} onClick={() => next(evaluation ? evaluation.score / 100 : 0, false)}>
                      继续 <Icon name="arrowRight" size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </main>
      </div>
    </div>
  );
}

function QuizBody({
  prompt,
  options,
  answer,
  selected,
  answered,
  onSelect,
  onContinue,
  explanation,
  compact,
}: {
  prompt: string;
  options: string[];
  answer: number;
  selected: number | null;
  answered: boolean;
  onSelect: (option: number) => void;
  onContinue: () => void;
  explanation: string;
  compact?: boolean;
}) {
  const parts = prompt.split("___");
  return (
    <div className="quiz">
      <div className="quiz__prompt" style={compact ? { fontSize: 18, padding: "18px 22px" } : undefined}>
        {parts.length > 1 ? (
          <>
            {parts[0]}
            <span className="quiz__blank">{selected !== null ? options[selected] : "___"}</span>
            {parts.slice(1).join("___")}
          </>
        ) : (
          prompt
        )}
      </div>
      <div className="quiz__options">
        {options.map((option, i) => {
          let cls = "option";
          if (answered && i === answer) cls += " option--correct";
          else if (answered && i === selected) cls += " option--wrong";
          else if (answered) cls += " option--dim";
          return (
            <button key={option} type="button" className={cls} disabled={answered} onClick={() => onSelect(i)}>
              <span className="option__key">{String.fromCharCode(65 + i)}</span>
              {option}
              {answered && i === answer ? <Icon name="check" size={16} style={{ marginLeft: "auto", color: "var(--sage)" }} /> : null}
              {answered && i === selected && i !== answer ? <Icon name="x" size={16} style={{ marginLeft: "auto", color: "var(--accent)" }} /> : null}
            </button>
          );
        })}
      </div>
      {answered ? (
        <>
          <div className={`feedback${selected === answer ? "" : " feedback--bad"}`}>
            <strong>{selected === answer ? "回答正确" : "再记住一次"}</strong>
            {explanation}
          </div>
          <div className="stage__footer">
            <span className="small muted">正确答案：{String.fromCharCode(65 + answer)}</span>
            <button className="btn btn--primary" onClick={onContinue}>
              继续 <Icon name="arrowRight" size={15} />
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
