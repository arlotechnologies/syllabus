'use client';
import type { RunResult } from './languages';

/**
 * Runs JavaScript and Python inside the browser, off the main thread, with a hard timeout.
 * JavaScript uses a Web Worker; Python uses Pyodide (CPython compiled to WebAssembly, open source).
 * Nothing is sent to a server.
 */
const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/';

const JS_WORKER = `
const fmt = (a) => a.map((x) => { if (typeof x === 'string') return x; try { return typeof x === 'object' ? JSON.stringify(x, null, 0) : String(x); } catch { return String(x); } }).join(' ');
self.onmessage = async (e) => {
  const { code, stdin } = e.data; const out = []; const err = [];
  const log = (...a) => out.push(fmt(a)); const warn = (...a) => err.push(fmt(a));
  const c = { log, info: log, debug: log, table: log, warn, error: warn, trace: warn };
  try {
    const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
    await new AsyncFunction('console', 'input', code)(c, stdin);
    postMessage({ ok: true, out, err });
  } catch (ex) { postMessage({ ok: false, out, err: [...err, String((ex && ex.stack) || ex)] }); }
};`;

const PY_WORKER = `
let py = null;
self.onmessage = async (e) => {
  const { code, stdin, base } = e.data; const out = []; const err = [];
  try {
    if (!py) { importScripts(base + 'pyodide.js'); py = await loadPyodide({ indexURL: base }); }
    postMessage({ ready: true });
    const lines = stdin.split('\\n'); let i = 0;
    py.setStdout({ batched: (s) => out.push(s) });
    py.setStderr({ batched: (s) => err.push(s) });
    py.setStdin({ stdin: () => (i < lines.length ? lines[i++] : undefined) });
    await py.runPythonAsync(code);
    postMessage({ ok: true, out, err });
  } catch (ex) { postMessage({ ok: false, out, err: [...err, String((ex && ex.message) || ex)] }); }
};`;

const urls: Record<string, string> = {};
const blobUrl = (key: 'js' | 'python') => (urls[key] ??= URL.createObjectURL(new Blob([key === 'js' ? JS_WORKER : PY_WORKER], { type: 'text/javascript' })));
let pyWorker: Worker | null = null;
let pyWorkerReady = false;

export function runInBrowser(kind: 'js' | 'python', code: string, stdin: string, onStatus: (s: string) => void, timeoutMs = 10_000): Promise<RunResult> {
  const started = performance.now();
  const worker = kind === 'python' ? (pyWorker ??= new Worker(blobUrl('python'))) : new Worker(blobUrl('js'));
  return new Promise((resolve) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const finish = (r: Omit<RunResult, 'engine' | 'compile' | 'exitCode' | 'memoryKb' | 'timeMs'>, kill: boolean) => {
      clearTimeout(timer);
      worker.onmessage = null; worker.onerror = null;
      if (kill || kind === 'js') { worker.terminate(); if (kind === 'python') { pyWorker = null; pyWorkerReady = false; } }
      resolve({ ...r, compile: '', exitCode: r.ok ? 0 : 1, memoryKb: null, timeMs: Math.round(performance.now() - started), engine: kind === 'python' ? 'Pyodide (in your browser)' : 'Web Worker (in your browser)' });
    };
    const arm = (ms: number) => { clearTimeout(timer); timer = setTimeout(() => finish({ stdout: '', stderr: `Stopped: the program ran longer than ${Math.round(ms / 1000)} seconds.`, status: 'Time Limit Exceeded', ok: false }, true), ms); };
    // The first Python run downloads the runtime, so it gets longer before the clock starts.
    arm(kind === 'python' && !pyWorkerReady ? 90_000 : timeoutMs);
    worker.onmessage = (e: MessageEvent) => {
      const d = e.data as { ready?: boolean; ok?: boolean; out?: string[]; err?: string[] };
      if (d.ready) { pyWorkerReady = true; onStatus('Running'); arm(timeoutMs); return; }
      const stderr = (d.err ?? []).join('\n');
      finish({ stdout: (d.out ?? []).join('\n') + ((d.out ?? []).length ? '\n' : ''), stderr, status: d.ok ? 'Accepted' : 'Runtime Error', ok: Boolean(d.ok) }, false);
    };
    worker.onerror = (e) => finish({ stdout: '', stderr: e.message || 'The runtime failed to start. Check your connection and try again.', status: 'Runtime Error', ok: false }, true);
    if (kind === 'python' && !pyWorkerReady) { onStatus('Loading the Python runtime (first run only)'); }
    worker.postMessage({ code, stdin, base: PYODIDE });
  });
}
