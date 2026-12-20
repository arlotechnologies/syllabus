'use client';
import { ArrowUp, Brain, Image as ImageIcon, Paperclip, FileText as FileIcon, Loader2, BookOpen, Briefcase, Code2, FileText, Home, Menu, MessageSquare, Mic, MicOff, Plus, RotateCcw, Sparkles, Square, Trash2, X, CalendarDays, Copy, Check } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSynced } from '@/lib/sync';
import { Markdown } from './Markdown';
import { type Attachment, MAX_FILES, readFile } from './files';
import { RESUME_KEY } from '@/components/dashboard/atsEngine';
import { DEFAULT_SETTINGS, SETTINGS_KEY, type SettingsDoc, withDefaults } from '@/components/dashboard/ProfileSettings';

type Role = 'user' | 'assistant';
type Msg = { role: Role; content: string; shown?: string; files?: { name: string; kind: 'doc' | 'image' }[]; images?: string[] };
const strip = (ms: Msg[]): Msg[] => ms.map(({ images: _i, ...rest }) => { void _i; return rest; });
type Chat = { id: string; title: string; mode: string; updatedAt: number; messages: Msg[] };
type Doc = { chats: Chat[] };
type Health = { ok: boolean; backend?: string; model?: string; models?: string[] } | null;

const MODES = [
  { id: 'general', label: 'Ask anything', icon: Sparkles, hint: 'General help' },
  { id: 'tutor', label: 'Tutor', icon: BookOpen, hint: 'Learn a topic step by step' },
  { id: 'code', label: 'Code helper', icon: Code2, hint: 'Write, fix and explain code' },
  { id: 'interview', label: 'Interview coach', icon: Briefcase, hint: 'Mock interview with feedback' },
  { id: 'resume', label: 'Resume reviewer', icon: FileText, hint: 'Sharper bullets and ATS tips' },
  { id: 'planner', label: 'Study planner', icon: CalendarDays, hint: 'Week-by-week plans' },
] as const;

const SUGGESTIONS: Record<string, string[]> = {
  general: ['Explain how a hash map works with an example', 'What should a final-year student do in the last 3 months before placements?', 'Compare SQL and NoSQL for a college project'],
  tutor: ['Teach me recursion from scratch', 'Explain Big-O with everyday examples', 'What is the difference between a process and a thread?'],
  code: ['Write a Python function to merge overlapping intervals', 'Why does my JavaScript loop print the same value every time?', 'Show me binary search in Java and explain it'],
  interview: ['Start a backend developer interview. Ask me one question at a time.', 'Give me a tricky OS question and grade my answer', 'Run an HR round: tell me about yourself'],
  resume: ['Rewrite: "Worked on a website for my college"', 'What keywords should a data analyst resume have?', 'How do I describe a final-year project in 3 bullets?'],
  planner: ['Make a 6-week DSA plan, 2 hours a day', 'Plan my week: 3 subjects, 1 project, 1 mock test', 'A 30-day roadmap to become job-ready in web development'],
};

const uid = () => Math.random().toString(36).slice(2, 10);
const titleOf = (t: string) => t.replace(/\s+/g, ' ').trim().slice(0, 44) || 'New chat';

function Bubble({ m, last, busy, onRetry }: { m: Msg; last: boolean; busy: boolean; onRetry: () => void }) {
  const [done, setDone] = useState(false);
  if (m.role === 'user') {
    return (
      <div className="flex flex-col items-end gap-1.5">
        {m.files?.length ? <div className="flex max-w-[85%] flex-wrap justify-end gap-1.5">{m.files.map((f, i) => <span key={i} className="flex items-center gap-1.5 rounded-xl border border-violet-200 bg-white px-2.5 py-1 text-xs text-slate-600">{f.kind === 'image' ? <ImageIcon className="size-3.5 text-violet-500" /> : <FileIcon className="size-3.5 text-violet-500" />}{f.name}</span>)}</div> : null}
        <div className="max-w-[85%] rounded-3xl rounded-br-lg bg-gradient-to-br from-violet-600 to-indigo-600 px-4 py-2.5 text-[15px] whitespace-pre-wrap text-white shadow-sm">{m.shown ?? m.content}</div>
      </div>
    );
  }
  return (
    <div className="flex gap-3">
      <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-white"><Sparkles className="size-4" /></span>
      <div className="min-w-0 flex-1 text-slate-800 dark:text-slate-100">
        <Markdown text={m.content} />
        {!busy && (
          <div className="mt-1 flex gap-1 text-slate-400">
            <button aria-label="Copy" onClick={() => { void navigator.clipboard.writeText(m.content).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); }); }} className="cursor-pointer rounded-lg p-1.5 hover:bg-slate-100 hover:text-slate-700">{done ? <Check className="size-4" /> : <Copy className="size-4" />}</button>
            {last && <button aria-label="Regenerate" onClick={onRetry} className="cursor-pointer rounded-lg p-1.5 hover:bg-slate-100 hover:text-slate-700"><RotateCcw className="size-4" /></button>}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SyllabusAI() {
  const [doc, setDoc, ready] = useSynced<Doc>('syllabus-ai-chats', { chats: [] });
  const chats = useMemo(() => [...(doc?.chats ?? [])].sort((a, b) => b.updatedAt - a.updatedAt), [doc]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mode, setMode] = useState<string>('general');
  const [input, setInput] = useState('');
  const [stream, setStream] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [health, setHealth] = useState<Health>(null);
  const [model, setModel] = useState('');
  const [nav, setNav] = useState(false);
  const [listening, setListening] = useState(false);
  const [files, setFiles] = useState<Attachment[]>([]);
  const [reading, setReading] = useState(false);
  const [drag, setDrag] = useState(false);
  const [settings, setSettings] = useSynced<SettingsDoc>(SETTINGS_KEY, DEFAULT_SETTINGS);
  const useBrain = withDefaults(settings).prefs.aiPersonalise;
  const setUseBrain = (fn: (v: boolean) => boolean) => setSettings((c) => { const w = withDefaults(c); return { ...w, prefs: { ...w.prefs, aiPersonalise: fn(w.prefs.aiPersonalise) } }; });
  const pick = useRef<HTMLInputElement>(null);
  const [resume] = useSynced<Record<string, unknown> | null>(RESUME_KEY, null);
  const [gap] = useSynced<{ done?: string[]; role?: string } | null>('syllabus-skill-gap', null);
  const [best] = useSynced<Record<string, number>>('syllabus-mock-best', {});
  const [ivw] = useSynced<{ title: string; score: number }[]>('syllabus-interview-history', []);
  const [learn] = useSynced<{ saved?: string[]; watched?: string[] } | null>('syllabus-learning', null);
  const context = useMemo(() => {
    const out: string[] = [];
    const r = resume as { name?: string; headline?: string; skills?: string; projects?: { name?: string }[] } | null;
    if (r && (r.skills || r.headline)) { out.push(`Resume: ${[r.name, r.headline].filter(Boolean).join(', ')}. Skills: ${r.skills ?? 'none listed'}. Projects: ${(r.projects ?? []).map((p) => p.name).filter(Boolean).join(', ') || 'none'}.`); }
    if (gap?.role) { out.push(`Target role in Skill gap: ${gap.role}. Topics completed: ${(gap.done ?? []).length}.`); }
    const tests = Object.entries(best ?? {});
    if (tests.length) { out.push(`Best mock test scores: ${tests.map(([k, v]) => `${k} ${v}%`).join(', ')}.`); }
    if (ivw?.length) { out.push(`Recent mock interviews: ${ivw.slice(0, 3).map((x) => `${x.title} ${x.score}%`).join(', ')}.`); }
    if (learn?.watched?.length) { out.push(`Course items watched: ${learn.watched.length}.`); }
    return out.join('\n');
  }, [resume, gap, best, ivw, learn]);

  const addFiles = async (list: FileList | File[]) => {
    const arr = Array.from(list); if (!arr.length) { return; }
    setReading(true); setError('');
    for (const f of arr) {
      if (files.length >= MAX_FILES) { setError(`You can attach up to ${MAX_FILES} files per message.`); break; }
      try { const a = await readFile(f); setFiles((p) => (p.length >= MAX_FILES ? p : [...p, a])); } catch (e) { setError((e as Error).message); }
    }
    setReading(false);
  };
  const abort = useRef<AbortController | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const recog = useRef<{ stop: () => void } | null>(null);

  const active = chats.find((c) => c.id === activeId) ?? null;
  const messages = active?.messages ?? [];

  useEffect(() => {
    void fetch('/api/ai/chat').then((r) => r.json()).then((h: Health) => { setHealth(h); if (h?.model) { setModel(h.model); } }).catch(() => setHealth({ ok: false }));
  }, []);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages.length, stream]);
  useEffect(() => { const el = box.current; if (el) { el.style.height = 'auto'; el.style.height = `${Math.min(el.scrollHeight, 200)}px`; } }, [input]);

  const commit = useCallback((id: string, fn: (c: Chat) => Chat) => setDoc((d) => ({ chats: (d?.chats ?? []).map((c) => (c.id === id ? fn(c) : c)) })), [setDoc]);

  const run = useCallback(async (id: string, history: Msg[], m: string) => {
    setBusy(true); setError(''); setStream('');
    const ctl = new AbortController(); abort.current = ctl;
    let acc = '';
    try {
      const res = await fetch('/api/ai/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal, body: JSON.stringify({ messages: history, mode: m, model, context: useBrain ? context : '' }) });
      if (!res.ok || !res.body) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(j.error ?? 'The AI engine did not respond.');
      }
      const reader = res.body.getReader(); const dec = new TextDecoder();
      for (;;) { const { done, value } = await reader.read(); if (done) { break; } acc += dec.decode(value, { stream: true }); setStream(acc); }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') { setError((e as Error).message || 'Something went wrong.'); }
    } finally {
      if (acc.trim()) { commit(id, (c) => ({ ...c, updatedAt: Date.now(), messages: [...strip(history), { role: 'assistant', content: acc }] })); }
      setStream(''); setBusy(false); abort.current = null;
    }
  }, [commit, model, useBrain, context]);

  const send = (text: string) => {
    const t = text.trim();
    if ((!t && !files.length) || busy || reading) { return; }
    const docs = files.filter((f) => f.kind === 'doc');
    const imgs = files.filter((f) => f.kind === 'image').map((f) => f.image!);
    const full = `${docs.map((d) => `--- FILE: ${d.name} ---\n${d.text}\n--- END FILE ---`).join('\n\n')}${docs.length ? '\n\n' : ''}${t || (imgs.length && !docs.length ? 'Describe this image and explain anything useful in it.' : 'Summarise the attached file(s) and point out what matters.')}`;
    const userMsg: Msg = { role: 'user', content: full, shown: t || undefined, files: files.map((f) => ({ name: f.name, kind: f.kind })), images: imgs.length ? imgs : undefined };
    setInput(''); setFiles([]);
    let id = activeId; let history: Msg[];
    if (!id || !active) {
      id = uid(); history = [userMsg];
      const chat: Chat = { id, title: titleOf(t || files[0]?.name || 'Attachment'), mode, updatedAt: Date.now(), messages: strip(history) };
      setDoc((d) => ({ chats: [chat, ...(d?.chats ?? [])].slice(0, 60) })); setActiveId(id);
    } else {
      history = [...active.messages, userMsg];
      commit(id, (c) => ({ ...c, updatedAt: Date.now(), messages: strip(history) }));
    }
    void run(id, history, active?.mode ?? mode);
  };

  const retry = () => {
    if (!active || busy) { return; }
    const history = active.messages.slice(0, active.messages[active.messages.length - 1]?.role === 'assistant' ? -1 : undefined);
    commit(active.id, (c) => ({ ...c, messages: history }));
    void run(active.id, history, active.mode);
  };

  const newChat = () => { abort.current?.abort(); setActiveId(null); setStream(''); setError(''); setNav(false); box.current?.focus(); };
  const del = (id: string) => { setDoc((d) => ({ chats: (d?.chats ?? []).filter((c) => c.id !== id) })); if (id === activeId) { newChat(); } };

  const voice = () => {
    if (listening) { recog.current?.stop(); return; }
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const C = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!C) { setError('Voice input is not supported in this browser. Try Chrome or Edge.'); return; }
    const r = new C(); r.lang = 'en-IN'; r.interimResults = false; r.continuous = false;
    r.onresult = (e) => { setInput((p) => `${p}${p ? ' ' : ''}${e.results[0][0].transcript}`); };
    r.onend = () => setListening(false); r.onerror = () => setListening(false);
    recog.current = r; setListening(true); r.start();
  };

  const modeInfo = MODES.find((x) => x.id === (active?.mode ?? mode)) ?? MODES[0];
  const offline = health && !health.ok;

  return (
    <div className="flex h-dvh bg-[#f7f7fb] text-slate-900">
      {nav && <button aria-label="Close menu" className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setNav(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-[#14112b] text-white transition-transform lg:static lg:translate-x-0 ${nav ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between p-4">
          <Link href="/" className="flex items-center gap-2 font-semibold"><span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-violet-500 to-cyan-400"><Sparkles className="size-4" /></span>Syllabus AI</Link>
          <button className="lg:hidden" aria-label="Close" onClick={() => setNav(false)}><X className="size-5" /></button>
        </div>
        <button onClick={newChat} className="mx-3 flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 px-3 py-2.5 text-sm hover:bg-white/10"><Plus className="size-4" /> New chat</button>
        <nav className="mt-3 flex-1 space-y-0.5 overflow-y-auto px-2 pb-3" aria-label="Chats">
          {ready && chats.length === 0 && <p className="px-3 py-6 text-center text-xs text-white/40">Your conversations appear here.</p>}
          {chats.map((c) => (
            <div key={c.id} className={`group flex items-center rounded-xl pr-1 ${c.id === activeId ? 'bg-white/15' : 'hover:bg-white/8'}`}>
              <button onClick={() => { abort.current?.abort(); setActiveId(c.id); setNav(false); setError(''); }} className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm"><MessageSquare className="size-4 shrink-0 opacity-60" /><span className="truncate">{c.title}</span></button>
              <button aria-label={`Delete ${c.title}`} onClick={() => del(c.id)} className="cursor-pointer rounded-lg p-1.5 text-white/40 opacity-0 group-hover:opacity-100 hover:text-white focus:opacity-100"><Trash2 className="size-4" /></button>
            </div>
          ))}
        </nav>
        <div className="space-y-1 border-t border-white/10 p-3 text-sm">
          <Link href="/dashboard/student" className="flex items-center gap-2 rounded-lg px-3 py-2 text-white/70 hover:bg-white/10"><Home className="size-4" /> Dashboard</Link>
          <Link href="/compiler" className="flex items-center gap-2 rounded-lg px-3 py-2 text-white/70 hover:bg-white/10"><Code2 className="size-4" /> Online compiler</Link>
        </div>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur">
          <button className="lg:hidden" aria-label="Open menu" onClick={() => setNav(true)}><Menu className="size-5" /></button>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{active?.title ?? 'New chat'}</p><p className="text-xs text-slate-500">{modeInfo.label}{health?.ok ? ` · ${model || health.model}` : ''}</p></div>
          <button onClick={() => setUseBrain((v) => !v)} aria-pressed={useBrain} title={useBrain ? 'Using your Syllabus data (resume, scores, skill gap) to personalise answers' : 'Personalisation is off'} className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${useBrain ? 'border-violet-300 bg-violet-50 text-violet-700' : 'border-slate-200 text-slate-500'}`}><Brain className="size-3.5" />{useBrain ? 'My data on' : 'My data off'}</button>
          {health?.ok && (health.models?.length ?? 0) > 1 && (
            <select aria-label="Model" value={model} onChange={(e) => setModel(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs">{health.models!.map((x) => <option key={x}>{x}</option>)}</select>
          )}
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${health === null ? 'bg-slate-100 text-slate-500' : health.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'}`}><span className={`size-1.5 rounded-full ${health === null ? 'bg-slate-400' : health.ok ? 'bg-emerald-500' : 'bg-blue-500'}`} />{health === null ? 'Checking' : health.ok ? 'Online' : 'Engine off'}</span>
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8">
            {!active && !busy && (
              <div className="space-y-8 pt-6 text-center">
                <div><span className="mx-auto grid size-16 place-items-center rounded-3xl bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-400 text-white shadow-lg"><Sparkles className="size-8" /></span>
                  <h1 className="mt-5 text-3xl font-semibold tracking-tight">How can I help you today?</h1>
                  <p className="mt-2 text-slate-500">Study, code, practise interviews and plan your placement season.</p></div>
                <div className="flex flex-wrap justify-center gap-2">
                  {MODES.map((x) => <button key={x.id} onClick={() => setMode(x.id)} title={x.hint} className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition ${mode === x.id ? 'border-violet-500 bg-violet-600 text-white shadow' : 'border-slate-200 bg-white text-slate-600 hover:border-violet-300'}`}><x.icon className="size-4" />{x.label}</button>)}
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  {SUGGESTIONS[mode].map((s) => <button key={s} onClick={() => send(s)} className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 text-left text-sm text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow">{s}</button>)}
                </div>
                {offline && (
                  <div className="mx-auto max-w-xl rounded-2xl border border-blue-200 bg-blue-50 p-4 text-left text-sm text-blue-900">
                    <p className="font-semibold">The AI engine is not connected yet</p>
                    <p className="mt-1">Run a free open-source model locally: install Ollama, then <code className="rounded bg-white px-1.5">ollama pull llama3.2</code>. Or set <code className="rounded bg-white px-1.5">AI_BASE_URL</code>, <code className="rounded bg-white px-1.5">AI_API_KEY</code> and <code className="rounded bg-white px-1.5">AI_MODEL</code> in <code className="rounded bg-white px-1.5">.env.local</code> for any OpenAI-compatible service, then restart.</p>
                  </div>
                )}
              </div>
            )}
            {messages.map((m, i) => <Bubble key={i} m={m} last={i === messages.length - 1} busy={busy} onRetry={retry} />)}
            {busy && (
              <div className="flex gap-3"><span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-white"><Sparkles className="size-4" /></span>
                <div className="min-w-0 flex-1">{stream ? <Markdown text={stream} /> : <div className="flex gap-1 py-3" aria-label="Thinking">{[0, 1, 2].map((d) => <span key={d} className="size-2 animate-bounce rounded-full bg-violet-400" style={{ animationDelay: `${d * 0.15}s` }} />)}</div>}</div></div>
            )}
            {error && <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}{active && <button onClick={retry} className="ml-3 cursor-pointer font-semibold underline">Try again</button>}</div>}
            <div ref={bottom} />
          </div>
        </div>

        <footer className="px-4 pb-4">
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); void addFiles(e.dataTransfer.files); }} className={`mx-auto w-full max-w-3xl rounded-3xl border bg-white p-2 shadow-lg focus-within:border-violet-400 ${drag ? 'border-violet-500 ring-4 ring-violet-200' : 'border-slate-200'}`}>
            {(files.length > 0 || reading) && (
              <div className="flex flex-wrap gap-2 px-2 pt-1 pb-2">
                {files.map((f) => (
                  <span key={f.id} className="flex items-center gap-2 rounded-xl bg-slate-100 py-1 pr-1.5 pl-1 text-xs text-slate-700" title={f.note}>
                    {f.kind === 'image' ? /* eslint-disable-next-line */ <img src={`data:image/jpeg;base64,${f.image}`} alt="" className="size-8 rounded-lg object-cover" /> : <FileIcon className="mx-1 size-4 text-violet-500" />}
                    <span className="max-w-[160px] truncate">{f.name}</span>
                    <button type="button" aria-label={`Remove ${f.name}`} onClick={() => setFiles((p) => p.filter((x) => x.id !== f.id))} className="cursor-pointer rounded-full p-0.5 hover:bg-slate-200"><X className="size-3.5" /></button>
                  </span>
                ))}
                {reading && <span className="flex items-center gap-1.5 px-2 py-1 text-xs text-slate-500"><Loader2 className="size-3.5 animate-spin" /> Reading…</span>}
              </div>
            )}
            <div className="flex items-end gap-2">
            <input ref={pick} type="file" multiple hidden accept="image/*,.pdf,.docx,.txt,.md,.csv,.json,.py,.js,.ts,.tsx,.jsx,.java,.c,.cpp,.cs,.go,.rs,.sql,.html,.css,.xml,.yml,.yaml,.log" onChange={(e) => { if (e.target.files) { void addFiles(e.target.files); } e.target.value = ''; }} />
            <button type="button" onClick={() => pick.current?.click()} aria-label="Attach files or images" title="Attach PDF, DOCX, images, text or code" className="grid size-10 cursor-pointer place-items-center rounded-full text-slate-500 hover:bg-slate-100"><Paperclip className="size-5" /></button>
            <textarea ref={box} value={input} rows={1} onChange={(e) => setInput(e.target.value)} onPaste={(e) => { const f = Array.from(e.clipboardData.files); if (f.length) { e.preventDefault(); void addFiles(f); } }} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }} placeholder={`Message Syllabus AI (${modeInfo.label.toLowerCase()})`} className="max-h-[200px] min-h-10 flex-1 resize-none bg-transparent px-3 py-2 text-[15px] outline-none" />
            <button type="button" onClick={voice} aria-label={listening ? 'Stop voice input' : 'Voice input'} className={`grid size-10 cursor-pointer place-items-center rounded-full ${listening ? 'animate-pulse bg-red-100 text-red-600' : 'text-slate-500 hover:bg-slate-100'}`}>{listening ? <MicOff className="size-5" /> : <Mic className="size-5" />}</button>
            {busy
              ? <button type="button" onClick={() => abort.current?.abort()} aria-label="Stop" className="grid size-10 cursor-pointer place-items-center rounded-full bg-slate-900 text-white"><Square className="size-4 fill-current" /></button>
              : <button type="submit" disabled={(!input.trim() && !files.length) || reading} aria-label="Send" className="grid size-10 cursor-pointer place-items-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white disabled:opacity-40"><ArrowUp className="size-5" /></button>}
            </div>
          </form>
          <p className="mt-2 text-center text-[11px] text-slate-400">Syllabus AI can make mistakes. Check important facts. Drop or paste PDFs, DOCX, images and code. Images are not kept in saved chats.</p>
        </footer>
      </section>
    </div>
  );
}

type SR = { lang: string; interimResults: boolean; continuous: boolean; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void; start: () => void; stop: () => void };
