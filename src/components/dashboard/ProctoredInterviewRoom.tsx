'use client';

import {
  attachProctorGuards,
  computeIntegrityScore,
  createChainedEvent,
  POLICY_MULTIPLIER,
  scanEnvironment,
  type EnvironmentScan,
  type PolicyMode,
  type ProctorEvent,
  type ProctorEventType,
} from '@/lib/proctorEngine';
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  Maximize2,
  Monitor,
  ShieldAlert,
  ShieldCheck,
  Video,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useStored } from './pageKit';
import { Btn, Card, Pill, cx } from './ui';

const PROMPTS = [
  'Walk me through the hardest technical bug you debugged recently. What hypothesis did you test first and how did you verify the fix?',
  'Describe a time you had to make a trade-off between performance and code maintainability under a tight deadline.',
  'How would you design a rate limiter for a public API that scales across multiple server instances?',
];

export type SubmittedHRInterview = {
  id: string;
  name: string;
  round: string;
  when: string;
  integrity: number;
  flags: string[];
  decision: 'Pending' | 'Advance' | 'Hold' | 'Reject';
  policy?: PolicyMode;
  events?: ProctorEvent[];
  answer?: string;
  reviewerNote?: string;
};

export default function ProctoredInterviewRoom({
  candidateName = 'Aarav Sharma',
  roundLabel = 'Technical HR Round (Proctored)',
  onClose,
}: {
  candidateName?: string;
  roundLabel?: string;
  onClose: () => void;
}) {
  const [, setHrRows] = useStored<SubmittedHRInterview[]>('syllabus-hr-interviews', []);
  const [phase, setPhase] = useState<'preflight' | 'active' | 'submitted'>('preflight');
  const [policy, setPolicy] = useState<PolicyMode>('strict');
  const [pledged, setPledged] = useState(false);
  const [scan, setScan] = useState<EnvironmentScan | null>(null);
  const [scanning, setScanning] = useState(false);
  const [camActive, setCamActive] = useState(false);
  const [camError, setCamError] = useState('');
  const [promptIdx, setPromptIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [events, setEvents] = useState<ProctorEvent[]>([]);
  const [lastWarning, setLastWarning] = useState<string>('');
  const [submittedScore, setSubmittedScore] = useState<number>(100);

  const prevHashRef = useRef<string>('GENESIS');
  const lastLenRef = useRef<number>(0);
  const lastInputAtRef = useRef<number>(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const eventsRef = useRef<ProctorEvent[]>([]);

  useEffect(() => {
    eventsRef.current = events;
  }, [events]);

  const recordEvent = useCallback(
    async (type: ProctorEventType, detail: string) => {
      const evt = await createChainedEvent(type, detail, prevHashRef.current, policy);
      prevHashRef.current = evt.hash;
      setEvents((prev) => [...prev, evt]);
      if (evt.severity !== 'info') {
        setLastWarning(`${evt.label}: ${evt.detail}`);
      }
      return evt;
    },
    [policy],
  );

  const runScan = useCallback(async () => {
    setScanning(true);
    const res = await scanEnvironment();
    setScan(res);
    setScanning(false);
  }, []);

  useEffect(() => {
    void runScan();
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [runScan]);

  const enableCamera = async () => {
    setCamError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; }
      setCamActive(true);
      await runScan();
      stream.getTracks().forEach((track) => {
        track.onended = () => {
          setCamActive(false);
          if (phase === 'active') {
            void recordEvent('media_stopped', `${track.kind} track ended mid-session.`);
          }
        };
      });
    } catch {
      setCamError('Camera/microphone permission denied or unavailable. You can still test the browser guards in simulation mode.');
    }
  };

  useEffect(() => {
    if (phase !== 'active') { return; }
    const detach = attachProctorGuards({
      onViolation: (type, detail) => { void recordEvent(type, detail); },
      blockClipboard: true,
      monitorFullscreen: true,
    });
    return detach;
  }, [phase, recordEvent]);

  const startSession = async () => {
    prevHashRef.current = 'GENESIS';
    setEvents([]);
    setLastWarning('');
    await recordEvent('session_started', `Policy: ${POLICY_MULTIPLIER[policy].label}`);

    if (scan?.virtualCameras.length) {
      await recordEvent('virtual_camera', `Detected: ${scan.virtualCameras.join(', ')}`);
    }
    if (scan?.multiMonitor) {
      await recordEvent('multi_monitor', 'Multiple monitors detected at session start.');
    }
    try {
      await containerRef.current?.requestFullscreen?.();
    } catch {
      /* fullscreen optional if denied by browser policy */
    }
    lastLenRef.current = 0;
    lastInputAtRef.current = Date.now();
    setPhase('active');
  };

  const handleAnswerChange = (next: string) => {
    const now = Date.now();
    const delta = next.length - lastLenRef.current;
    const elapsed = now - lastInputAtRef.current;
    if (delta > 35 && elapsed < 200) {
      void recordEvent('paste_burst', `Inserted ${delta} characters in ${elapsed}ms.`);
    }
    lastLenRef.current = next.length;
    lastInputAtRef.current = now;
    setAnswer(next);
  };

  const submitSession = async () => {
    const closing = await recordEvent('session_submitted', `Word count: ${answer.trim().split(/\s+/).filter(Boolean).length}`);
    const finalEvents = [...eventsRef.current, closing];
    const summary = computeIntegrityScore(finalEvents, policy);
    setSubmittedScore(summary.score);

    const record: SubmittedHRInterview = {
      id: `proctored_${Date.now()}`,
      name: candidateName,
      round: roundLabel,
      when: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' (Live)',
      integrity: summary.score,
      flags: summary.flags,
      decision: 'Pending',
      policy,
      events: finalEvents,
      answer: answer.trim(),
    };
    setHrRows((prev) => [record, ...prev]);

    if (document.fullscreenElement) {
      await document.exitFullscreen?.().catch(() => undefined);
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setCamActive(false);
    setPhase('submitted');
  };

  const summary = useMemo(() => computeIntegrityScore(events, policy), [events, policy]);
  const words = answer.trim() ? answer.trim().split(/\s+/).length : 0;

  return (
    <div ref={containerRef} className="space-y-5 bg-white p-1">
      {phase === 'preflight' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-4">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                <ShieldCheck className="size-5" />
              </span>
              <div>
                <p className="text-tagline-1 font-semibold text-secondary">Proctored Security Pre-Check</p>
                <p className="text-tagline-3 text-secondary/70">
                  Monitors tab switching, fullscreen exits, clipboard/drag-drop, DevTools shortcuts, typing bursts, virtual cameras, and extended displays. All events are SHA-256 hash-chained.
                </p>
              </div>
            </div>
            <select
              aria-label="Proctoring strictness"
              value={policy}
              onChange={(e) => setPolicy(e.target.value as PolicyMode)}
              className="text-tagline-3 rounded-full border border-blue-300 bg-white px-3.5 py-1.5 font-medium text-secondary">
              <option value="standard">Standard Policy</option>
              <option value="strict">Strict Policy</option>
              <option value="high-stakes">High-Stakes Policy</option>
            </select>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-tagline-2 font-semibold text-secondary flex items-center gap-2">
                  <Video className="size-4 text-blue-600" /> Camera &amp; Mic
                </p>
                <Pill tone={camActive ? 'green' : 'gray'}>{camActive ? 'Live' : 'Optional for demo'}</Pill>
              </div>
              <div className="relative aspect-video overflow-hidden rounded-xl border border-stroke-3 bg-slate-900">
                <video ref={videoRef} autoPlay muted playsInline className="size-full object-cover" />
                {!camActive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/75">
                    <Video className="size-7" />
                    <span className="text-xs">Camera preview inactive</span>
                  </div>
                )}
              </div>
              {camError && <p className="text-xs text-amber-700">{camError}</p>}
              <div className="flex gap-2">
                <Btn variant="outline" size="sm" onClick={enableCamera}>
                  {camActive ? 'Re-check camera' : 'Enable camera & mic'}
                </Btn>
                <Btn variant="ghost" size="sm" onClick={runScan}>
                  {scanning ? 'Scanning…' : 'Re-scan environment'}
                </Btn>
              </div>
            </Card>

            <Card className="space-y-3">
              <p className="text-tagline-2 font-semibold text-secondary flex items-center gap-2">
                <Monitor className="size-4 text-blue-600" /> Environment Integrity Scan
              </p>
              <ul className="space-y-2.5 text-sm">
                <li className="flex items-center justify-between rounded-xl bg-background-2 px-3 py-2">
                  <span>Virtual camera drivers</span>
                  {scan?.virtualCameras.length ? (
                    <Pill tone="red"><ShieldAlert className="size-3" /> Suspected</Pill>
                  ) : (
                    <Pill tone="green"><CheckCircle2 className="size-3" /> Clean</Pill>
                  )}
                </li>
                <li className="flex items-center justify-between rounded-xl bg-background-2 px-3 py-2">
                  <span>Extended / multi-monitor</span>
                  {scan?.multiMonitor ? (
                    <Pill tone="yellow"><AlertTriangle className="size-3" /> Detected</Pill>
                  ) : (
                    <Pill tone="green"><CheckCircle2 className="size-3" /> Single screen</Pill>
                  )}
                </li>
                <li className="flex items-center justify-between rounded-xl bg-background-2 px-3 py-2">
                  <span>Viewport coverage</span>
                  <Pill tone={(scan?.viewportRatio ?? 1) < 0.68 ? 'yellow' : 'green'}>
                    {Math.round((scan?.viewportRatio ?? 1) * 100)}%
                  </Pill>
                </li>
                <li className="flex items-center justify-between rounded-xl bg-background-2 px-3 py-2">
                  <span>Tamper-evident SHA-256 log</span>
                  <Pill tone="green"><Lock className="size-3" /> Ready</Pill>
                </li>
              </ul>
              {scan?.virtualCameras.length ? (
                <p className="text-xs text-red-700">
                  Detected virtual video input: {scan.virtualCameras.join(', ')}. Switch to a physical webcam.
                </p>
              ) : null}
            </Card>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-stroke-3 bg-[#f8fafc] p-3.5 text-xs text-secondary/85">
            <input
              type="checkbox"
              checked={pledged}
              onChange={(e) => setPledged(e.target.checked)}
              className="mt-0.5 size-4 accent-blue-600"
            />
            <span>
              <strong>Candidate Integrity Pledge:</strong> I confirm this is my own unaided response. I understand browser focus, clipboard, shortcut, and device signals are logged in a tamper-evident SHA-256 chain for human HR review.
            </span>
          </label>

          <div className="flex flex-wrap justify-end gap-2">
            <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
            <Btn variant="primary" disabled={!pledged} onClick={startSession}>
              <Maximize2 className="size-4" /> Start Proctored Session
            </Btn>
          </div>
        </div>
      )}

      {phase === 'active' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stroke-3 bg-[#f8fafc] px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone="green"><Lock className="size-3" /> Session Locked</Pill>
              <Pill tone={summary.score >= 85 ? 'green' : summary.score >= 65 ? 'yellow' : 'red'}>
                Integrity {summary.score}/100
              </Pill>
              <Pill tone="violet">{POLICY_MULTIPLIER[policy].label}</Pill>
              <span className="text-xs text-secondary/60">
                Chain: {events.length} event{events.length === 1 ? '' : 's'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Btn
                variant="outline"
                size="sm"
                onClick={() => containerRef.current?.requestFullscreen?.().catch(() => undefined)}>
                Re-enter fullscreen
              </Btn>
              <Btn variant="primary" size="sm" onClick={submitSession}>
                Submit to HR Review
              </Btn>
            </div>
          </div>

          {lastWarning && (
            <div role="alert" className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900">
              <ShieldAlert className="size-4 shrink-0 text-amber-600" />
              <span>Signal logged: {lastWarning}</span>
            </div>
          )}

          <Card className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
                Question {promptIdx + 1} of {PROMPTS.length}
              </p>
              <div className="flex gap-1.5">
                {PROMPTS.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPromptIdx(i)}
                    className={cx(
                      'cursor-pointer rounded-full px-2.5 py-0.5 text-xs font-medium',
                      promptIdx === i ? 'bg-blue-600 text-white' : 'bg-slate-100 text-secondary/70',
                    )}>
                    Q{i + 1}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-tagline-1 font-medium text-secondary">{PROMPTS[promptIdx]}</p>
            <textarea
              value={answer}
              onChange={(e) => handleAnswerChange(e.target.value)}
              rows={7}
              placeholder="Type your response here. Copy, paste, drag-drop, and DevTools shortcuts are monitored."
              className="w-full rounded-2xl border border-stroke-3 bg-white p-3.5 text-sm text-secondary outline-none focus:border-blue-500"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-secondary/60">
              <span>{words} words typed · SHA-256 tail: {prevHashRef.current.slice(0, 12)}…</span>
              <span>Tip: Try switching tabs or pasting to test live anti-cheat logging.</span>
            </div>
          </Card>

          <Card className="space-y-2">
            <p className="text-xs font-semibold text-secondary">Live Integrity Event Log</p>
            <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
              {events.map((e) => (
                <div key={e.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-background-2 px-3 py-1.5 text-xs">
                  <span className="font-medium text-secondary">{e.label}</span>
                  <span className="text-secondary/60">{e.detail}</span>
                  <Pill tone={e.severity === 'info' ? 'gray' : e.severity === 'low' ? 'cyan' : e.severity === 'medium' ? 'yellow' : 'red'}>
                    {e.penalty ? `-${e.penalty}` : 'ok'}
                  </Pill>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {phase === 'submitted' && (
        <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <ShieldCheck className="size-6" />
          </span>
          <h3 className="text-heading-5 font-semibold text-secondary">Proctored Session Sealed &amp; Sent to HR</h3>
          <p className="mx-auto max-w-md text-sm text-secondary/75">
            Final Integrity Score: <strong>{submittedScore}/100</strong> · {events.length} SHA-256 chained events recorded. HR can inspect and cryptographically verify the log under <strong>HR Dashboard → Interviews</strong>.
          </p>
          <div className="flex justify-center gap-2 pt-2">
            <Btn variant="outline" onClick={onClose}>Close</Btn>
            <Btn variant="primary" href="/dashboard/hr/interviews">Open HR Review View</Btn>
          </div>
        </div>
      )}
    </div>
  );
}
