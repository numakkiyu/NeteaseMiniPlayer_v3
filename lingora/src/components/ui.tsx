import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import type { BadgeDef } from "../types";
import { Icon, type IconName } from "./Icon";

export function ProgressRing({
  value,
  size = 96,
  stroke = 6,
  color = "var(--accent)",
  track = "rgba(23,19,15,0.1)",
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  children?: ReactNode;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = circumference - (clamped / 100) * circumference;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.9s cubic-bezier(0.22,0.61,0.36,1)" }}
        />
      </svg>
      <div className="ring__inner">{children ?? <span className="ring__value">{clamped}%</span>}</div>
    </div>
  );
}

export function Avatar({ name, color, size }: { name: string; color?: string; size?: "sm" | "md" | "lg" }) {
  const cls = size === "sm" ? "avatar avatar--sm" : size === "lg" ? "avatar avatar--lg" : "avatar";
  return (
    <span className={cls} style={color ? { background: color } : undefined} aria-hidden="true">
      {name.slice(0, 1)}
    </span>
  );
}

export function Meter({ value, tone = "ink" }: { value: number; tone?: "ink" | "accent" | "sage" }) {
  const cls = tone === "accent" ? "meter__fill meter__fill--accent" : tone === "sage" ? "meter__fill meter__fill--sage" : "meter__fill";
  return (
    <div className="meter" role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <div className={cls} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function PanelHead({ title, hint, right }: { title: string; hint?: string; right?: ReactNode }) {
  return (
    <div className="panel__head">
      <div>
        <div className="panel__title">{title}</div>
        {hint ? <div className="panel__hint">{hint}</div> : null}
      </div>
      {right}
    </div>
  );
}

export function BadgeIcon({ icon, size = 18 }: { icon: string; size?: number }) {
  return <Icon name={icon as IconName} size={size} />;
}

export function ToastHost() {
  const [toasts, setToasts] = useState<{ id: number; badge: BadgeDef }[]>([]);

  useEffect(() => {
    function onBadge(event: Event) {
      const badge = (event as CustomEvent<BadgeDef>).detail;
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, badge }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4200);
    }
    window.addEventListener("lingora:badge", onBadge);
    return () => window.removeEventListener("lingora:badge", onBadge);
  }, []);

  if (!toasts.length) return null;
  return (
    <div className="toast-stack" role="status">
      {toasts.map(({ id, badge }) => (
        <div className="toast" key={id}>
          <span className="toast__icon">
            <Icon name={badge.icon as IconName} size={22} />
          </span>
          <div>
            <strong>解锁徽章 · {badge.name}</strong>
            <span>{badge.desc}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
