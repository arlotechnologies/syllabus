import type { InterviewQ } from './practiceData';

/** Rule-based interview scoring that runs in the browser. Nothing is sent anywhere. */
export type Dimension = { id: 'relevance' | 'depth' | 'structure' | 'specifics' | 'clarity'; label: string; score: number; tip: string };
export type Scored = { score: number; hit: string[]; miss: string[]; words: number; dims: Dimension[] };
export type Coach = { score?: number; strengths: string[]; improvements: string[]; followUp?: string; model: string };

const FILLERS = /\b(um+|uh+|like|you know|basically|actually|sort of|kind of|i guess|stuff|things)\b/gi;
const FLOW = /\b(first|second|third|then|next|finally|because|so that|therefore|for example|for instance|as a result|in conclusion|however|situation|task|action|result)\b/gi;
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export function scoreAnswer(answer: string, q: InterviewQ): Scored {
  const text = answer.toLowerCase();
  const words = answer.trim().split(/\s+/).filter(Boolean);
  const n = words.length;
  const hit = q.keywords.filter((k) => text.includes(k.toLowerCase()));
  const miss = q.keywords.filter((k) => !hit.includes(k));

  const relevance = clamp((hit.length / Math.max(1, q.keywords.length)) * 100);
  // Depth: 60 to 160 words is the sweet spot for a spoken answer.
  const depth = clamp(n < 60 ? (n / 60) * 100 : n <= 160 ? 100 : Math.max(60, 100 - (n - 160) / 4));
  const flow = (answer.match(FLOW) ?? []).length;
  const structure = clamp(Math.min(1, flow / 4) * 100);
  const numbers = (answer.match(/\b\d[\d,.]*\s?(%|ms|x|users|requests|hours|days|k|m)?/gi) ?? []).length;
  const proper = (answer.match(/\b[A-Z][a-zA-Z]{2,}\b/g) ?? []).length - 1;
  const specifics = clamp(Math.min(1, numbers / 2) * 60 + Math.min(1, Math.max(0, proper) / 4) * 40);
  const filler = (answer.match(FILLERS) ?? []).length;
  const clarity = clamp(100 - (filler / Math.max(1, n)) * 600);

  const dims: Dimension[] = [
    { id: 'relevance', label: 'Relevance', score: relevance, tip: miss.length ? `Work in: ${miss.slice(0, 3).join(', ')}.` : 'You covered the key ideas.' },
    { id: 'depth', label: 'Depth', score: depth, tip: n < 60 ? `Only ${n} words. Explain how and why, not just what.` : n > 160 ? 'Trim it. Lead with the answer, then support it.' : 'Good length for a spoken answer.' },
    { id: 'structure', label: 'Structure', score: structure, tip: flow < 3 ? 'Use a clear order: situation, action, result (STAR), or first, then, finally.' : 'Your answer flows in a clear order.' },
    { id: 'specifics', label: 'Specifics', score: specifics, tip: specifics < 50 ? 'Add a number or a named tool or project to make it believable.' : 'Good concrete detail.' },
    { id: 'clarity', label: 'Clarity', score: clarity, tip: filler > 2 ? `Cut filler words (${filler} found: um, like, basically).` : 'Clean delivery.' },
  ];
  const score = clamp(relevance * 0.35 + depth * 0.2 + structure * 0.15 + specifics * 0.2 + clarity * 0.1);
  return { score: n < 5 ? 0 : score, hit, miss, words: n, dims };
}

/** The weakest two dimensions across all answers, for the report's "work on this next". */
export function weakest(all: Scored[]) {
  const ids = ['relevance', 'depth', 'structure', 'specifics', 'clarity'] as const;
  return ids.map((id) => {
    const d = all.map((a) => a.dims.find((x) => x.id === id)!);
    return { id, label: d[0]?.label ?? id, avg: Math.round(d.reduce((s, x) => s + x.score, 0) / Math.max(1, d.length)), tip: d.sort((a, b) => a.score - b.score)[0]?.tip ?? '' };
  }).sort((a, b) => a.avg - b.avg);
}

/* ───────── voice (built-in browser features, free) ───────── */
type SpeechRecognitionLike = { lang: string; continuous: boolean; interimResults: boolean; start: () => void; stop: () => void; onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };
export const speechSupported = () => typeof window !== 'undefined' && Boolean((window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition);
export function createRecognizer(): SpeechRecognitionLike | null {
  const w = window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike };
  const C = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!C) { return null; }
  const r = new C(); r.lang = 'en-IN'; r.continuous = true; r.interimResults = true;
  return r;
}
export function speak(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) { return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'en-IN'; u.rate = 0.98;
  window.speechSynthesis.speak(u);
}
export const stopSpeaking = () => { if (typeof window !== 'undefined' && 'speechSynthesis' in window) { window.speechSynthesis.cancel(); } };
