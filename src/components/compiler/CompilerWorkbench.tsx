'use client';
import { Check, CheckCircle2, Copy, Download, Lightbulb, Link2, Play, Plus, RotateCcw, Sparkles, Trash2, XCircle } from 'lucide-react';
import { DEFAULT_SETTINGS, SETTINGS_KEY, type SettingsDoc, withDefaults } from '@/components/dashboard/ProfileSettings';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { runInBrowser } from '@/lib/browserRunner';
import { LANGUAGES, type RunResult, langById } from '@/lib/languages';
import { useSynced } from '@/lib/sync';
import { BRAND, STARTERS, type TestCase, type TestResult, decodeShare, encodeShare, explainError, iconUrl, sameOutput } from './compilerExtras';

type Saved = { lang: string; code: Record<string, string>; stdin: string; tests?: TestCase[] };
type Tab = 'output' | 'errors' | 'compiler' | 'details';
type Panel = 'input' | 'tests';
type Past = { id: number; lang: string; status: string; ok: boolean; ms: number | null; at: string };

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
const tid = () => Math.random().toString(36).slice(2, 8);

/** A language's logo in its original colours, or a coloured badge when it has none. */
function LangLogo({ id, size = 20 }: { id: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  const url = iconUrl(id);
  const b = BRAND[id] ?? { color: '#864ffe', short: id.slice(0, 2) };
  if (!url || failed) {
    return <span aria-hidden className="inline-flex shrink-0 items-center justify-center rounded-md font-bold text-white" style={{ width: size, height: size, background: b.color, fontSize: Math.max(8, size * 0.38) }}>{b.short}</span>;
  }
  return <img src={url} alt="" width={size} height={size} loading="lazy" onError={() => setFailed(true)} className="shrink-0" />;
}

/** An online compiler: write code, give input, run it, read the console, test it, share it. */
export default function CompilerWorkbench({ compact = false }: { compact?: boolean }) {
  const [prefs] = useSynced<SettingsDoc>(SETTINGS_KEY, DEFAULT_SETTINGS);
  const startLang = withDefaults(prefs).prefs.compilerLang;
  const [saved, setSaved] = useSynced<Saved>('syllabus-compiler', { lang: startLang, code: {}, stdin: '', tests: [] });
  const lang = langById(saved?.lang ?? startLang);
  const code = saved?.code?.[lang.id] ?? lang.hello;
  const stdin = saved?.stdin ?? '';
  const tests = saved?.tests ?? [];
  const [result, setResult] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('output');
  const [panel, setPanel] = useState<Panel>('input');
  const [history, setHistory] = useState<Past[]>([]);
  const [copied, setCopied] = useState('');
  const [testResults, setTestResults] = useState<TestResult[] | null>(null);
  const [testing, setTesting] = useState(false);
  const [ai, setAi] = useState<{ text?: string; error?: string; loading?: boolean } | null>(null);
  const [langQuery, setLangQuery] = useState('');
  const [showAllLangs, setShowAllLangs] = useState(false);
  const gutter = useRef<HTMLDivElement>(null);
  const runId = useRef(0);
  const lineCount = useMemo(() => code.split('\n').length, [code]);
  const filteredLanguages = useMemo(
    () => (langQuery.trim() ? LANGUAGES.filter((l) => l.label.toLowerCase().includes(langQuery.trim().toLowerCase())) : LANGUAGES),
    [langQuery],
  );
  const visibleLanguages = useMemo(() => {
    if (langQuery.trim() || showAllLangs) { return filteredLanguages; }
    const base = filteredLanguages.slice(0, 18);
    if (!base.some((l) => l.id === lang.id)) { base.push(lang); }
    return base;
  }, [filteredLanguages, langQuery, showAllLangs, lang]);
  const setCode = (v: string) => setSaved((s) => ({ ...s, code: { ...(s?.code ?? {}), [lang.id]: v } }));

  // Open a shared link: #c=<encoded program>
  useEffect(() => {
    const s = decodeShare(window.location.hash);
    if (s && LANGUAGES.some((l) => l.id === s.l)) {
      setSaved((cur) => ({ ...cur, lang: s.l, code: { ...(cur?.code ?? {}), [s.l]: s.c }, stdin: s.i ?? cur?.stdin ?? '' }));
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [setSaved]);

  /** Run the program once with the given input. Used by Run and by the test runner. */
  const execute = useCallback(async (input: string, onStatus: (s: string) => void): Promise<RunResult> => {
    try {
      if (lang.browser) { return await runInBrowser(lang.browser, code, input, onStatus); }
      onStatus('Sending to the code engine');
      const res = await fetch('/api/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ language: lang.id, code, stdin: input }) });
      const body = (await res.json().catch(() => ({}))) as Partial<RunResult> & { error?: string };
      if (!res.ok) { throw new Error(body.error ?? `The code engine answered ${res.status}.`); }
      return body as RunResult;
    } catch (e) {
      return { stdout: '', stderr: e instanceof Error ? e.message : 'Could not run the program.', compile: '', status: 'Could not run', ok: false, exitCode: null, timeMs: null, memoryKb: null, engine: '-' };
    }
  }, [lang, code]);

  const run = useCallback(async () => {
    if (busy || testing || !code.trim()) { return; }
    const mine = ++runId.current;
    setBusy('Running'); setResult(null); setTab('output'); setAi(null);
    const r = await execute(stdin, setBusy);
    if (mine !== runId.current) { return; }
    setResult(r); setBusy(null);
    setTab(r.compile.trim() && !r.ok ? 'compiler' : r.stderr.trim() && !r.stdout.trim() ? 'errors' : 'output');
    setHistory((h) => [{ id: mine, lang: lang.label, status: r.status, ok: r.ok, ms: r.timeMs, at: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) }, ...h].slice(0, 8));
  }, [busy, testing, code, execute, stdin, lang.label]);

  const runTests = async () => {
    if (busy || testing || !tests.length) { return; }
    setTesting(true); setTestResults([]);
    const out: TestResult[] = [];
    for (const t of tests.slice(0, 10)) {
      const r = await execute(t.input, () => undefined);
      const hardError = !r.ok && !r.stdout.trim();
      out.push({ id: t.id, pass: !hardError && sameOutput(r.stdout, t.expected), got: r.stdout, error: hardError ? (r.compile || r.stderr || r.status) : undefined, ms: r.timeMs });
      setTestResults([...out]);
    }
    setTesting(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); void run(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [run]);

  const onTab = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Tab') { return; }
    e.preventDefault();
    const el = e.currentTarget; const { selectionStart: a, selectionEnd: b } = el;
    setCode(code.slice(0, a) + '  ' + code.slice(b));
    requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = a + 2; });
  };

  const flash = (what: string) => { setCopied(what); setTimeout(() => setCopied(''), 1600); };
  const text = tab === 'output' ? result?.stdout : tab === 'errors' ? result?.stderr : tab === 'compiler' ? result?.compile : '';
  const copy = async (what: string, value: string) => { try { await navigator.clipboard.writeText(value); flash(what); } catch { /* clipboard blocked */ } };
  const share = () => void copy('link', `${window.location.origin}/compiler#c=${encodeShare({ l: lang.id, c: code, i: stdin })}`);
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' }));
    a.download = `main.${lang.ext}`; a.click(); URL.revokeObjectURL(a.href);
  };

  const applyStarter = (id: string) => {
    const s = STARTERS.find((x) => x.id === id);
    if (!s) { return; }
    const target = s.code[lang.id] ? lang.id : 'python';
    setSaved((cur) => ({
      ...cur, lang: target, code: { ...(cur?.code ?? {}), [target]: s.code[target] }, stdin: s.input ?? '',
      tests: s.input !== undefined && s.expected !== undefined ? [{ id: tid(), input: s.input, expected: s.expected }] : cur?.tests ?? [],
    }));
    setTestResults(null); setResult(null);
  };
  const patchTest = (id: string, p: Partial<TestCase>) => setSaved((s) => ({ ...s, tests: (s?.tests ?? []).map((t) => (t.id === id ? { ...t, ...p } : t)) }));

  const problemText = result ? [result.compile, result.stderr].filter((x) => x.trim()).join('\n') : '';
  const hint = problemText ? explainError(problemText) : null;
  const askAi = async () => {
    setAi({ loading: true });
    try {
      const res = await fetch('/api/explain', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ language: lang.label, code, error: problemText }) });
      const body = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
      setAi(res.ok && body.text ? { text: body.text } : { error: body.error ?? 'The AI helper is not running. Install Ollama and run: ollama pull llama3.2' });
    } catch { setAi({ error: 'Could not reach the AI helper.' }); }
  };

  const tabs: { id: Tab; label: string; n?: boolean }[] = [
    { id: 'output', label: 'Output', n: Boolean(result?.stdout.trim()) }, { id: 'errors', label: 'Errors', n: Boolean(result?.stderr.trim()) },
    { id: 'compiler', label: 'Compiler', n: Boolean(result?.compile.trim()) }, { id: 'details', label: 'Details' },
  ];
  const btn = 'text-tagline-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-3.5 py-1.5 font-medium text-secondary shadow-1 transition-all hover:border-blue-400 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50';
  const passed = testResults?.filter((t) => t.pass).length ?? 0;

  return (
    <div className="space-y-4">
      {/* Logo bar: wrapped 2-3 row language selector (no horizontal scrollbar) */}
      <div className="space-y-2.5 rounded-2xl border border-stroke-3 bg-white/95 p-3 shadow-1 backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <input
            type="search"
            aria-label="Filter languages"
            value={langQuery}
            onChange={(e) => setLangQuery(e.target.value)}
            placeholder="Search from 35+ languages..."
            className="text-tagline-3 w-full rounded-xl border border-stroke-3 bg-[#f8fafc] px-3 py-1.5 text-secondary outline-none transition-colors focus:border-blue-500 focus:bg-white sm:w-64"
          />
          {!langQuery.trim() && filteredLanguages.length > 18 && (
            <button
              type="button"
              onClick={() => setShowAllLangs((v) => !v)}
              className="text-tagline-3 cursor-pointer rounded-full border border-blue-200 bg-blue-50 px-3 py-1 font-medium text-blue-700 transition hover:bg-blue-100">
              {showAllLangs ? 'Show fewer (2–3 rows)' : `Show all ${filteredLanguages.length} languages`}
            </button>
          )}
        </div>
        <div role="tablist" aria-label="Languages" className="flex flex-wrap gap-1.5">
          {visibleLanguages.map((l) => {
            const on = l.id === lang.id;
            return (
              <button key={l.id} role="tab" aria-selected={on} title={l.label} onClick={() => setSaved((s) => ({ ...s, lang: l.id }))}
                className={cx('text-tagline-3 flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-medium transition-all', on ? 'border-[#1d4ed8] bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] text-white shadow-[0_4px_12px_rgba(37,99,235,0.28)]' : 'border-stroke-3 bg-white text-secondary hover:-translate-y-0.5 hover:border-blue-300')}>
                <span className={cx('rounded-md', on && 'bg-white p-0.5')}><LangLogo id={l.id} size={16} /></span>{l.label}
              </button>);
          })}
          {visibleLanguages.length === 0 && <span className="text-tagline-3 px-2 py-1 text-secondary/60">No matching language</span>}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-stroke-3 bg-white/95 px-4 py-3 shadow-1">
        <span className="flex items-center gap-2.5">
          <LangLogo id={lang.id} size={26} />
          <span className="text-tagline-1 text-secondary font-semibold">{lang.label}</span>
        </span>
        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700">
          {lang.browser ? 'In-browser runtime' : 'Cloud engine'}
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <select aria-label="DSA starters" value="" onChange={(e) => applyStarter(e.target.value)} className="text-tagline-3 cursor-pointer rounded-full border border-stroke-3 bg-white px-3.5 py-1.5 font-medium text-secondary shadow-1 outline-none focus:border-blue-500">
            <option value="">DSA starters...</option>{STARTERS.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </select>
          <button type="button" className={btn} onClick={() => setCode(lang.hello)}><RotateCcw className="size-3.5" /> Reset</button>
          <button type="button" className={btn} onClick={download}><Download className="size-3.5" /> Download</button>
          <button type="button" className={btn} onClick={share}>{copied === 'link' ? <Check className="size-3.5 text-[#3f8a00]" /> : <Link2 className="size-3.5" />} {copied === 'link' ? 'Link copied' : 'Share link'}</button>
          <button type="button" onClick={() => void run()} disabled={Boolean(busy) || testing} className="text-tagline-2 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-5 py-2 font-medium text-white shadow-[0_6px_18px_rgba(37,99,235,0.35)] transition-all hover:from-[#1d4ed8] hover:to-[#1e40af] disabled:opacity-60">
            <Play className="size-4 fill-white" /> {busy ? 'Running...' : 'Run'} <kbd className="hidden rounded bg-white/20 px-1.5 text-[10px] sm:inline">Ctrl+Enter</kbd>
          </button>
        </div>
      </div>

      <div className={cx('grid gap-4', compact ? 'lg:grid-cols-2' : 'xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]')}>
        <div className="space-y-3">
          <div className="shadow-2 overflow-hidden rounded-2xl border border-[#1e293b] bg-[#0f1220] transition-shadow focus-within:ring-2 focus-within:ring-blue-500/40">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#151a2e] px-4 py-2.5 text-[11px] text-white/70">
              <span className="flex items-center gap-2.5">
                <span className="flex items-center gap-1.5" aria-hidden>
                  <span className="size-2.5 rounded-full bg-[#ff5f56]" />
                  <span className="size-2.5 rounded-full bg-[#ffbd2e]" />
                  <span className="size-2.5 rounded-full bg-[#27c93f]" />
                </span>
                <LangLogo id={lang.id} size={14} />
                <span className="font-mono text-white/90">main.{lang.ext}</span>
              </span>
              <div className="flex items-center gap-3">
                <span>{lineCount} lines</span>
                <button type="button" onClick={() => void copy('code', code)} className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-white/75 transition-colors hover:bg-white/10 hover:text-white">
                  {copied === 'code' ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
                  {copied === 'code' ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
            <div className="flex h-[440px]">
              <div ref={gutter} aria-hidden className="w-11 shrink-0 overflow-hidden bg-black/25 py-3 pr-2 text-right font-mono text-[12px] leading-[1.6] text-white/30 select-none">
                {Array.from({ length: lineCount }, (_, i) => <div key={i}>{i + 1}</div>)}
              </div>
              <textarea aria-label="Code editor" spellCheck={false} value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={onTab}
                onScroll={(e) => { if (gutter.current) { gutter.current.scrollTop = e.currentTarget.scrollTop; } }}
                className="h-full min-w-0 flex-1 resize-none bg-transparent p-3 font-mono text-[13px] leading-[1.6] whitespace-pre text-[#e6e9f5] caret-blue-400 outline-none" />
            </div>
          </div>

          <div className="rounded-2xl border border-stroke-3 bg-white p-3.5 shadow-1">
            <div className="mb-2.5 flex items-center gap-1" role="tablist">
              {(['input', 'tests'] as Panel[]).map((p) => (
                <button key={p} role="tab" aria-selected={panel === p} onClick={() => setPanel(p)} className={cx('text-tagline-3 cursor-pointer rounded-full px-3.5 py-1 font-medium transition-colors', panel === p ? 'bg-[#2563eb] text-white' : 'text-secondary/70 hover:text-secondary')}>
                  {p === 'input' ? 'Input (stdin)' : `Test cases${tests.length ? ` (${tests.length})` : ''}`}
                </button>))}
              {testResults && panel === 'tests' && <span className={cx('text-tagline-3 ml-auto font-semibold', passed === testResults.length ? 'text-[#3f8a00]' : 'text-[#b3361a]')}>{passed}/{testResults.length} passed</span>}
            </div>
            {panel === 'input' ? (
              <textarea aria-label="Program input" rows={3} value={stdin} onChange={(e) => setSaved((s) => ({ ...s, stdin: e.target.value }))} placeholder="Type any input your program reads, one value per line"
                className="text-tagline-2 w-full rounded-2xl border border-stroke-3 bg-[#f8fafc] px-4 py-2.5 font-mono text-[12px] outline-none focus:border-blue-500 focus:bg-white" />
            ) : (
              <div className="space-y-3">
                {tests.length === 0 && <p className="text-tagline-3">Add a case with the input and the output you expect. Run all of them with one click, like an online judge.</p>}
                {tests.map((t, i) => {
                  const r = testResults?.find((x) => x.id === t.id);
                  return (
                    <div key={t.id} className={cx('space-y-2 rounded-xl border p-3', r ? (r.pass ? 'border-[#7bc31a]' : 'border-[#e8590c]') : 'border-stroke-3')}>
                      <div className="flex items-center gap-2"><span className="text-tagline-3 font-semibold text-secondary">Case {i + 1}</span>
                        {r && (r.pass ? <span className="text-tagline-3 inline-flex items-center gap-1 text-[#3f8a00]"><CheckCircle2 className="size-4" /> Passed{r.ms !== null ? ` · ${r.ms} ms` : ''}</span> : <span className="text-tagline-3 inline-flex items-center gap-1 text-[#b3361a]"><XCircle className="size-4" /> Failed</span>)}
                        <button type="button" aria-label={`Remove case ${i + 1}`} onClick={() => setSaved((s) => ({ ...s, tests: (s?.tests ?? []).filter((x) => x.id !== t.id) }))} className="ml-auto cursor-pointer text-secondary/50 hover:text-secondary"><Trash2 className="size-4" /></button></div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <textarea aria-label={`Case ${i + 1} input`} rows={2} placeholder="Input" value={t.input} onChange={(e) => patchTest(t.id, { input: e.target.value })} className="w-full rounded-xl border border-stroke-3 px-3 py-2 font-mono text-[12px] outline-none focus:border-blue-500" />
                        <textarea aria-label={`Case ${i + 1} expected output`} rows={2} placeholder="Expected output" value={t.expected} onChange={(e) => patchTest(t.id, { expected: e.target.value })} className="w-full rounded-xl border border-stroke-3 px-3 py-2 font-mono text-[12px] outline-none focus:border-blue-500" />
                      </div>
                      {r && !r.pass && <pre className="overflow-auto rounded-lg bg-[#0f1220] p-2 font-mono text-[11px] whitespace-pre-wrap text-[#ff9b85]">{r.error ? r.error : `Got:      ${r.got.trim() || '(nothing)'}\nExpected: ${t.expected.trim()}`}</pre>}
                    </div>);
                })}
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={btn} disabled={tests.length >= 10} onClick={() => setSaved((s) => ({ ...s, tests: [...(s?.tests ?? []), { id: tid(), input: '', expected: '' }] }))}><Plus className="size-3.5" /> Add case</button>
                  <button type="button" className={btn} disabled={!tests.length || testing || Boolean(busy)} onClick={() => void runTests()}><Play className="size-3.5" /> {testing ? 'Running tests...' : 'Run all tests'}</button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <div className="shadow-2 flex h-[440px] flex-col overflow-hidden rounded-2xl border border-stroke-3 bg-white">
            <div className="flex flex-wrap items-center gap-1 border-b border-stroke-3 bg-[#f8fafc] px-2.5 py-2" role="tablist">
              {tabs.map((t) => (
                <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cx('text-tagline-3 cursor-pointer rounded-full px-3.5 py-1 font-medium transition-colors', tab === t.id ? 'bg-[#2563eb] text-white' : 'text-secondary/70 hover:text-secondary')}>
                  {t.label}{t.n && <span className="ml-1 inline-block size-1.5 rounded-full bg-[#e8590c] align-middle" />}
                </button>))}
              <div className="ml-auto flex items-center gap-1">
                <button type="button" aria-label="Copy" title="Copy" onClick={() => void copy('out', text ?? '')} className="cursor-pointer rounded-full p-1.5 text-secondary/60 hover:text-secondary">{copied === 'out' ? <Check className="size-4 text-[#3f8a00]" /> : <Copy className="size-4" />}</button>
                <button type="button" aria-label="Clear console" title="Clear" onClick={() => { setResult(null); setAi(null); }} className="cursor-pointer rounded-full p-1.5 text-secondary/60 hover:text-secondary"><Trash2 className="size-4" /></button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-auto bg-[#0f1220] p-4" aria-live="polite">
              {busy ? <p className="font-mono text-[12px] text-white/70"><span className="mr-2 inline-block size-2 animate-pulse rounded-full bg-blue-400" />{busy}...</p>
                : !result ? <p className="font-mono text-[12px] text-white/40">Press Run (or Ctrl+Enter) to see the output here.</p>
                : tab === 'details' ? (
                  <dl className="grid grid-cols-[110px_1fr] gap-y-1.5 font-mono text-[12px] text-white/80">
                    <dt className="text-white/40">Status</dt><dd>{result.status}</dd>
                    <dt className="text-white/40">Exit code</dt><dd>{result.exitCode ?? '-'}</dd>
                    <dt className="text-white/40">Time</dt><dd>{result.timeMs !== null ? `${result.timeMs} ms` : '-'}</dd>
                    <dt className="text-white/40">Memory</dt><dd>{result.memoryKb !== null ? `${(result.memoryKb / 1024).toFixed(1)} MB` : '-'}</dd>
                    <dt className="text-white/40">Engine</dt><dd>{result.engine}</dd>
                  </dl>)
                : (text ?? '').trim() ? <pre className={cx('font-mono text-[13px] leading-[1.6] whitespace-pre-wrap', tab === 'output' ? 'text-[#c7f284]' : 'text-[#ff9b85]')}>{text}</pre>
                : <p className="font-mono text-[12px] text-white/40">{tab === 'output' ? 'The program printed nothing.' : 'Nothing here.'}</p>}
            </div>
            {result && (
              <div className="flex flex-wrap items-center gap-3 border-t border-stroke-3 px-4 py-2">
                <span className={cx('text-tagline-3 rounded-full px-2.5 py-0.5 font-medium', result.ok ? 'bg-ns-green-light text-[#3f6b00]' : 'bg-[#ffe4dc] text-[#b3361a]')}>{result.status}</span>
                <span className="text-tagline-3">{result.timeMs !== null ? `${result.timeMs} ms` : ''}{result.memoryKb !== null ? ` · ${(result.memoryKb / 1024).toFixed(1)} MB` : ''}</span>
                <span className="text-tagline-3 ml-auto">{result.engine}</span>
              </div>)}
          </div>

          {problemText && !busy && (
            <div className="space-y-2 rounded-2xl border border-[#f5c6b8] bg-[#fff6f3] p-4">
              <p className="text-tagline-2 flex items-center gap-2 font-semibold text-secondary"><Lightbulb className="size-4 text-[#e8590c]" /> {hint ? hint.title : 'Something went wrong'}</p>
              <p className="text-tagline-3 !text-secondary">{hint ? hint.fix : 'Read the first error line, find that line number in your code, and fix the first problem before the rest.'}</p>
              {!ai && <button type="button" className={btn} onClick={() => void askAi()}><Sparkles className="size-3.5" /> Explain with AI (open-source model)</button>}
              {ai?.loading && <p className="text-tagline-3">Asking the AI helper...</p>}
              {ai?.text && <p className="text-tagline-3 rounded-xl bg-white p-3 whitespace-pre-wrap !text-secondary">{ai.text}</p>}
              {ai?.error && <p className="text-tagline-3">{ai.error}</p>}
            </div>)}

          {history.length > 0 && (
            <div className="rounded-2xl border border-stroke-3 bg-white p-3">
              <p className="text-tagline-3 mb-1.5 font-medium text-secondary">This session</p>
              <ul className="space-y-1">{history.map((h) => <li key={h.id} className="text-tagline-3 flex items-center gap-2"><span className={cx('size-2 rounded-full', h.ok ? 'bg-[#7bc31a]' : 'bg-[#e8590c]')} />{h.lang}<span className="text-secondary/60">· {h.status}{h.ms !== null ? ` · ${h.ms} ms` : ''}</span><span className="ml-auto">{h.at}</span></li>)}</ul>
            </div>)}
        </div>
      </div>
    </div>
  );
}
