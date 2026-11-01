import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useStore } from "../lib/store";
import { Icon } from "../components/Icon";
import { Avatar } from "../components/ui";

export function Landing() {
  const { user, login, register, demoLogin } = useStore();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (user) return <Navigate to={user.onboarded ? "/app" : "/onboarding"} replace />;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (mode === "register" && !name.trim()) {
      setError("请填写你的昵称");
      return;
    }
    if (!email.trim() || !password) {
      setError("请填写邮箱与密码");
      return;
    }
    const result = mode === "login" ? login(email, password) : register(name, email, password);
    if (!result.ok) {
      setError(result.error ?? "操作失败，请稍后重试");
      return;
    }
    navigate("/app");
  }

  return (
    <div className="auth">
      <section className="auth__stage">
        <div className="auth__brand">
          <span className="auth__brandmark">
            <Icon name="globe" size={22} />
            Lingora
          </span>
          <span className="auth__brand-meta">Language, in motion</span>
        </div>

        <div className="auth__hero">
          <span className="auth__kicker">沉浸式多语学习</span>
          <h1 className="auth__title">
            把世界
            <br />
            <em>说给你听</em>
          </h1>
          <p className="auth__lede">
            分级课程、真实场景练习与每日学习路径。英语、日语、韩语，从第一句问候到自在表达。
          </p>
        </div>

        <div className="auth__words">
          {[
            { text: "Hello", lang: "EN · 英语", note: "你好" },
            { text: "こんにちは", lang: "JP · 日语", note: "你好" },
            { text: "안녕하세요", lang: "KR · 韩语", note: "你好" },
          ].map((word, index) => (
            <div className="auth__word" key={word.lang} style={{ animationDelay: `${0.18 + index * 0.08}s` }}>
              <span className="auth__word-index">0{index + 1}</span>
              <span className="auth__word-text">
                {word.text}
                <small>{word.note}</small>
              </span>
              <span className="auth__word-lang">{word.lang}</span>
            </div>
          ))}
        </div>

        <div className="auth__foot">
          <span>45,000+ 学习者 · 3 种语言 · A1 至 B1 分级</span>
          <span>© 2026 Lingora</span>
        </div>
      </section>

      <section className="auth__panel">
        <div className="auth__form">
          <h2 className="auth__form-title">{mode === "login" ? "欢迎回来" : "创建学习账户"}</h2>
          <p className="auth__form-sub">
            {mode === "login" ? "继续今天的沉浸式学习。" : "两分钟完成设置，生成你的专属路径。"}
          </p>

          <div className="auth__tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={`auth__tab${mode === "login" ? " auth__tab--active" : ""}`}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              登录
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              className={`auth__tab${mode === "register" ? " auth__tab--active" : ""}`}
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              注册
            </button>
          </div>

          <form className="auth__fields" onSubmit={handleSubmit}>
            {mode === "register" ? (
              <label className="field">
                <span className="field__label">昵称</span>
                <input
                  className="input"
                  type="text"
                  placeholder="我们该怎么称呼你"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="nickname"
                />
              </label>
            ) : null}
            <label className="field">
              <span className="field__label">邮箱</span>
              <input
                className="input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </label>
            <label className="field">
              <span className="field__label">密码</span>
              <input
                className="input"
                type="password"
                placeholder={mode === "login" ? "输入密码" : "至少 6 位字符"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
            </label>
            {error ? <div className="auth__error">{error}</div> : null}
            <button className="btn btn--primary btn--lg btn--block" type="submit">
              {mode === "login" ? "进入学习空间" : "创建账户"}
              <Icon name="arrowRight" size={17} />
            </button>
          </form>

          <div className="auth__divider">或直接体验</div>

          <button
            type="button"
            className="auth__demo"
            onClick={() => {
              demoLogin();
              navigate("/app");
            }}
          >
            <Avatar name="澪" />
            <div style={{ flex: 1 }}>
              <strong>使用演示账户 · 阿澪</strong>
              <span>已有 14 节课程记录 · 连续学习 7 天</span>
            </div>
            <Icon name="arrowRight" size={16} />
          </button>

          <p className="auth__legal">
            演示账户数据保存在本机浏览器中。注册即表示同意服务条款与隐私政策。
          </p>
        </div>
      </section>
    </div>
  );
}
