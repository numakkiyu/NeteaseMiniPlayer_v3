import type { LangId } from "../types";
import { clamp } from "./utils";

export const speechLang: Record<LangId, string> = {
  en: "en-US",
  ja: "ja-JP",
  ko: "ko-KR",
};

export function ttsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speak(text: string, lang: LangId, rate = 1): Promise<void> {
  if (!ttsSupported()) return Promise.resolve();
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = speechLang[lang];
    utterance.rate = rate;
    const voices = synth.getVoices();
    const voice = voices.find((v) => v.lang?.toLowerCase().startsWith(lang === "en" ? "en" : lang));
    if (voice) utterance.voice = voice;
    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    synth.speak(utterance);
  });
}

interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onresult: ((event: RecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

interface RecognitionEventLike {
  results: { [index: number]: { [index: number]: { transcript: string } }; length: number };
}

type RecognitionCtor = new () => RecognitionLike;

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function recognitionSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export function listenOnce(
  lang: LangId,
  handlers: {
    onStart?: () => void;
    onResult: (transcript: string) => void;
    onError?: (error: string) => void;
    onEnd?: () => void;
  },
): (() => void) | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) return null;
  const recognition = new Ctor();
  recognition.lang = speechLang[lang];
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;
  recognition.onstart = () => handlers.onStart?.();
  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript ?? "";
    handlers.onResult(transcript);
  };
  recognition.onerror = (event) => handlers.onError?.(event.error ?? "unknown");
  recognition.onend = () => handlers.onEnd?.();
  recognition.start();
  return () => {
    try {
      recognition.abort();
    } catch {
      // 忽略识别器已停止的情况
    }
  };
}

export interface SpeakEvaluation {
  score: number;
  heard: string;
  tokens: { text: string; matched: boolean }[];
  matched: number;
  total: number;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.,!?;:，。！？、；：'"“”‘’()（）\-—…]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function evaluateSpeech(target: string, heard: string, lang: LangId): SpeakEvaluation {
  const cleanedTarget = normalize(target);
  const cleanedHeard = normalize(heard);
  const parts =
    lang === "en"
      ? cleanedTarget.split(" ").filter(Boolean)
      : Array.from(cleanedTarget.replace(/\s/g, ""));
  const heardParts = lang === "en" ? cleanedHeard.split(" ").filter(Boolean) : Array.from(cleanedHeard.replace(/\s/g, ""));

  const remaining = [...heardParts];
  let matched = 0;
  const tokens = parts.map((part) => {
    const idx = remaining.indexOf(part);
    if (idx >= 0) {
      remaining.splice(idx, 1);
      matched += 1;
      return { text: part, matched: true };
    }
    return { text: part, matched: false };
  });

  const ratio = parts.length ? matched / parts.length : 0;
  const score = clamp(Math.round(ratio * 100), 0, 100);
  return { score, heard, tokens, matched, total: parts.length };
}
