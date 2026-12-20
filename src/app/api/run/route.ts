import { LANGUAGES, type RunResult, langById } from '@/lib/languages';
import { createRateLimiter } from '@/lib/server/ai';
import { fail, json, readJson, requireSession } from '@/lib/server/http';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * Runs code on an open-source execution engine: Judge0 CE (default) or Piston, at RUNNER_URL.
 * RUNNER_KIND=judge0|piston, RUNNER_URL=<base url>, RUNNER_API_KEY optional (sent as X-Auth-Token).
 * Self-host with docker (see docker-compose.runner.yml). JavaScript and Python also run in the browser without this.
 */
const KIND = (process.env.RUNNER_KIND ?? 'judge0').toLowerCase() === 'piston' ? 'piston' : 'judge0';
const BASE = (process.env.RUNNER_URL ?? (KIND === 'piston' ? 'https://emkc.org/api/v2/piston' : 'https://ce.judge0.com')).replace(/\/+$/, '');
const KEY = process.env.RUNNER_API_KEY;
const MAX_CODE = 64 * 1024;
const MAX_STDIN = 16 * 1024;

const limited = createRateLimiter(20);

const headers = (): Record<string, string> => ({ 'Content-Type': 'application/json', ...(KEY ? { 'X-Auth-Token': KEY } : {}) });
const b64 = (s: string) => Buffer.from(s, 'utf8').toString('base64');
const unb64 = (s: string | null | undefined) => (s ? Buffer.from(s, 'base64').toString('utf8') : '');
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const failure = (message: string, status = 502) => fail(message, status);

let judgeLangs: { at: number; list: { id: number; name: string }[] } | null = null;
async function judge0Id(pattern: RegExp): Promise<number | null> {
  if (!judgeLangs || Date.now() - judgeLangs.at > 3_600_000) {
    const res = await fetch(`${BASE}/languages`, { headers: headers(), signal: AbortSignal.timeout(10_000) });
    if (!res.ok) { throw new Error(`The code engine answered ${res.status}.`); }
    judgeLangs = { at: Date.now(), list: (await res.json()) as { id: number; name: string }[] };
  }
  const versionOf = (n: string) => (n.match(/(\d+(?:\.\d+)*)/)?.[1] ?? '0').split('.').reduce((a, p, i) => a + Number(p) / 1000 ** i, 0);
  const matches = judgeLangs.list.filter((l) => pattern.test(l.name)).sort((a, b) => versionOf(b.name) - versionOf(a.name) || b.id - a.id);
  return matches[0]?.id ?? null;
}

async function runJudge0(pattern: RegExp, code: string, stdin: string): Promise<RunResult> {
  const id = await judge0Id(pattern);
  if (!id) { throw new Error('That language is not installed on the code engine.'); }
  const create = await fetch(`${BASE}/submissions?base64_encoded=true&wait=false`, {
    method: 'POST', headers: headers(), signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({ language_id: id, source_code: b64(code), stdin: b64(stdin) }),
  });
  if (!create.ok) { throw new Error(`The code engine refused the run (${create.status}).`); }
  const { token } = (await create.json()) as { token?: string };
  if (!token) { throw new Error('The code engine did not return a run id.'); }
  for (let i = 0; i < 40; i += 1) {
    await sleep(i < 4 ? 400 : 900);
    const res = await fetch(`${BASE}/submissions/${token}?base64_encoded=true&fields=stdout,stderr,compile_output,message,status,time,memory,exit_code`, { headers: headers(), signal: AbortSignal.timeout(10_000) });
    if (!res.ok) { continue; }
    const r = (await res.json()) as { stdout?: string; stderr?: string; compile_output?: string; message?: string; status?: { id: number; description: string }; time?: string; memory?: number; exit_code?: number };
    if (!r.status || r.status.id <= 2) { continue; }
    return {
      stdout: unb64(r.stdout), stderr: unb64(r.stderr) || unb64(r.message), compile: unb64(r.compile_output),
      status: r.status.description, ok: r.status.id === 3, exitCode: r.exit_code ?? null,
      timeMs: r.time ? Math.round(Number(r.time) * 1000) : null, memoryKb: r.memory ?? null, engine: 'Judge0 CE',
    };
  }
  throw new Error('The run took too long to finish.');
}

async function runPiston(name: string, code: string, stdin: string, ext: string): Promise<RunResult> {
  const res = await fetch(`${BASE}/execute`, {
    method: 'POST', headers: headers(), signal: AbortSignal.timeout(40_000),
    body: JSON.stringify({ language: name, version: '*', files: [{ name: `main.${ext}`, content: code }], stdin }),
  });
  const body = (await res.json().catch(() => ({}))) as { message?: string; compile?: { stdout: string; stderr: string; code: number }; run?: { stdout: string; stderr: string; code: number; signal?: string | null } };
  if (!res.ok || !body.run) { throw new Error(body.message ?? `The code engine answered ${res.status}.`); }
  const compileFailed = body.compile && body.compile.code !== 0;
  return {
    stdout: body.run.stdout ?? '', stderr: body.run.stderr ?? '', compile: body.compile ? `${body.compile.stdout}${body.compile.stderr}` : '',
    status: compileFailed ? 'Compilation Error' : body.run.signal ? `Stopped (${body.run.signal})` : body.run.code === 0 ? 'Accepted' : 'Runtime Error',
    ok: !compileFailed && body.run.code === 0, exitCode: body.run.code, timeMs: null, memoryKb: null, engine: 'Piston',
  };
}

export async function POST(request: Request) {
  if (!(await requireSession())) { return fail('Sign in to run code on the server.', 401); }
  if (limited(request)) { return fail('Too many runs. Wait a minute and try again.', 429); }
  const b = await readJson<{ language?: string; code?: string; stdin?: string }>(request);
  const lang = LANGUAGES.find((l) => l.id === b?.language);
  if (!b || !lang || typeof b.code !== 'string' || !b.code.trim()) { return fail('Send a language and some code.', 400); }
  if (b.code.length > MAX_CODE) { return fail('That program is too large (64 KB limit).', 413); }
  const stdin = typeof b.stdin === 'string' ? b.stdin.slice(0, MAX_STDIN) : '';
  try {
    const result = KIND === 'piston' ? await runPiston(langById(lang.id).piston, b.code, stdin, lang.ext) : await runJudge0(lang.judge0, b.code, stdin);
    return json(result);
  } catch (error) {
    const raw = error instanceof Error ? error.message : '';
    const message = !raw || raw === 'fetch failed' || /abort|timeout/i.test(raw) ? 'The code engine could not be reached.' : raw;
    return failure(`${message} Set RUNNER_URL to a Judge0 CE or Piston instance (see docker-compose.runner.yml).`);
  }
}
