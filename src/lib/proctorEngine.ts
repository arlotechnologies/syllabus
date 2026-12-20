/**
 * Shared client-side Interview Anti-Cheat & Proctoring Engine.
 * Monitors browser integrity signals, scores session risk, checks virtual cameras / extended displays,
 * and maintains a SHA-256 hash-chained event log so HR reviewers can detect tampering.
 *
 * NOTE: Proctoring signals are evidence for human reviewers, never automatic proof of misconduct.
 */

export type ProctorEventType =
  | 'session_started'
  | 'session_submitted'
  | 'tab_switch'
  | 'window_blur'
  | 'fullscreen_exit'
  | 'copy_attempt'
  | 'cut_attempt'
  | 'paste_attempt'
  | 'drop_attempt'
  | 'context_menu'
  | 'devtools_shortcut'
  | 'print_screen'
  | 'paste_burst'
  | 'multi_monitor'
  | 'resize_anomaly'
  | 'virtual_camera'
  | 'media_stopped'
  | 'extended_idle';

export type ProctorSeverity = 'info' | 'low' | 'medium' | 'high' | 'critical';
export type PolicyMode = 'standard' | 'strict' | 'high-stakes';

export type ProctorEvent = {
  id: string;
  type: ProctorEventType;
  label: string;
  severity: ProctorSeverity;
  detail: string;
  at: string;
  penalty: number;
  prevHash: string;
  hash: string;
};

export type CheatRule = {
  type: ProctorEventType;
  label: string;
  severity: ProctorSeverity;
  penalty: number;
  description: string;
  mitigation: string;
};

export const CHEAT_RULES: Record<ProctorEventType, CheatRule> = {
  session_started: {
    type: 'session_started', label: 'Session started', severity: 'info', penalty: 0,
    description: 'Genesis event recorded when the proctored session begins.',
    mitigation: 'Establishes the root SHA-256 hash for tamper detection.',
  },
  session_submitted: {
    type: 'session_submitted', label: 'Session submitted', severity: 'info', penalty: 0,
    description: 'Closing event sealing the proctored transcript and integrity log.',
    mitigation: 'Finalizes the cryptographic chain reviewed by HR.',
  },
  tab_switch: {
    type: 'tab_switch', label: 'Tab switched', severity: 'high', penalty: 12,
    description: 'Browser tab lost visibility (Page Visibility API).',
    mitigation: 'Logged with exact timestamp and duration away; warns candidate.',
  },
  window_blur: {
    type: 'window_blur', label: 'Window focus lost', severity: 'medium', penalty: 7,
    description: 'Interview window lost OS focus (e.g., Alt-Tab or secondary app).',
    mitigation: 'Flags possible external lookup or overlay messaging app.',
  },
  fullscreen_exit: {
    type: 'fullscreen_exit', label: 'Exited fullscreen', severity: 'high', penalty: 10,
    description: 'Candidate exited mandatory fullscreen interview mode.',
    mitigation: 'Prompts immediate re-entry and notifies HR timeline.',
  },
  copy_attempt: {
    type: 'copy_attempt', label: 'Copy blocked', severity: 'medium', penalty: 6,
    description: 'Attempted to copy question prompt or screen text.',
    mitigation: 'Prevented by default and recorded to stop question leaks.',
  },
  cut_attempt: {
    type: 'cut_attempt', label: 'Cut blocked', severity: 'low', penalty: 3,
    description: 'Attempted to cut content from the interview room.',
    mitigation: 'Recorded for context if repeated.',
  },
  paste_attempt: {
    type: 'paste_attempt', label: 'Paste blocked', severity: 'high', penalty: 10,
    description: 'Attempted to paste external text into the response area.',
    mitigation: 'Blocked to prevent pasting AI-generated answers.',
  },
  drop_attempt: {
    type: 'drop_attempt', label: 'Drag-and-drop blocked', severity: 'medium', penalty: 8,
    description: 'Attempted to drag text or files into the answer field.',
    mitigation: 'Blocked to close drag-drop paste bypasses.',
  },
  context_menu: {
    type: 'context_menu', label: 'Right-click blocked', severity: 'low', penalty: 2,
    description: 'Right-click context menu invoked during an active round.',
    mitigation: 'Blocked to deter quick inspect/copy/translate shortcuts.',
  },
  devtools_shortcut: {
    type: 'devtools_shortcut', label: 'DevTools shortcut blocked', severity: 'high', penalty: 14,
    description: 'Pressed F12, Ctrl/Cmd+Shift+I/J/C, or Ctrl/Cmd+U.',
    mitigation: 'Blocked and escalated as a high-severity signal.',
  },
  print_screen: {
    type: 'print_screen', label: 'Screenshot key detected', severity: 'medium', penalty: 8,
    description: 'Pressed PrintScreen key during active question.',
    mitigation: 'Logged to deter capturing proprietary interview prompts.',
  },
  paste_burst: {
    type: 'paste_burst', label: 'Typing/paste burst anomaly', severity: 'critical', penalty: 18,
    description: 'More than 35 characters inserted in a single event (< 150ms).',
    mitigation: 'Catches browser extensions or typing-macro bypass scripts.',
  },
  multi_monitor: {
    type: 'multi_monitor', label: 'Extended display detected', severity: 'high', penalty: 12,
    description: 'OS reports multiple connected monitors (screen.isExtended).',
    mitigation: 'Warns candidate to disconnect secondary screens before starting.',
  },
  resize_anomaly: {
    type: 'resize_anomaly', label: 'Split-screen / resize anomaly', severity: 'medium', penalty: 6,
    description: 'Browser viewport shrank below 68% of screen width during session.',
    mitigation: 'Flags side-by-side windows hiding notes or AI copilots.',
  },
  virtual_camera: {
    type: 'virtual_camera', label: 'Virtual camera suspected', severity: 'critical', penalty: 25,
    description: 'Media device label matches known virtual camera drivers (OBS, ManyCam, etc.).',
    mitigation: 'Flags candidate for strict human identity verification.',
  },
  media_stopped: {
    type: 'media_stopped', label: 'Camera/mic interrupted', severity: 'high', penalty: 12,
    description: 'Active camera or microphone track ended or muted unexpectedly.',
    mitigation: 'Records gap so HR can distinguish disconnects from evasion.',
  },
  extended_idle: {
    type: 'extended_idle', label: 'Extended inactivity', severity: 'low', penalty: 4,
    description: 'No typing or interaction detected for over 45 seconds during response.',
    mitigation: 'Low-weight evidence for reviewing reading-off-screen pauses.',
  },
};

export const POLICY_MULTIPLIER: Record<PolicyMode, { label: string; mult: number; passFloor: number; warnFloor: number; desc: string }> = {
  standard: { label: 'Standard', mult: 1.0, passFloor: 85, warnFloor: 65, desc: 'Balanced signals for campus HR rounds.' },
  strict: { label: 'Strict', mult: 1.35, passFloor: 90, warnFloor: 72, desc: 'Higher penalties for tab switches, paste bursts, and fullscreen exits.' },
  'high-stakes': { label: 'High-Stakes', mult: 1.75, passFloor: 94, warnFloor: 80, desc: 'Zero-tolerance weighting for final offers and proctored coding rounds.' },
};

const VIRTUAL_CAM_RE = /\b(obs|manycam|snap\s*camera|camtwist|xsplit|virtual|v4l2loopback|droidcam|iriun|epoccam|ndi\s*video|mmhmm|chromacam|splitcam|youcam|webcamoid|fake|loopback)\b/i;

export async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Deterministic fallback for restricted non-secure contexts
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0').repeat(8);
}

export async function createChainedEvent(
  type: ProctorEventType,
  detail: string,
  prevHash: string,
  policy: PolicyMode = 'standard',
): Promise<ProctorEvent> {
  const rule = CHEAT_RULES[type];
  const at = new Date().toISOString();
  const penalty = Math.round(rule.penalty * (policy === 'standard' ? 1 : POLICY_MULTIPLIER[policy].mult));
  const id = `evt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const payload = `${prevHash}|${id}|${type}|${at}|${penalty}|${detail}`;
  const hash = await sha256Hex(payload);
  return { id, type, label: rule.label, severity: rule.severity, detail, at, penalty, prevHash, hash };
}

export async function verifyEventChain(events: ProctorEvent[]): Promise<{ valid: boolean; brokenAt: number | null }> {
  if (events.length === 0) { return { valid: true, brokenAt: null }; }
  let expectedPrev = 'GENESIS';
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    if (e.prevHash !== expectedPrev) { return { valid: false, brokenAt: i }; }
    const payload = `${e.prevHash}|${e.id}|${e.type}|${e.at}|${e.penalty}|${e.detail}`;
    const recomputed = await sha256Hex(payload);
    if (recomputed !== e.hash) { return { valid: false, brokenAt: i }; }
    expectedPrev = e.hash;
  }
  return { valid: true, brokenAt: null };
}

export type IntegritySummary = {
  score: number;
  tier: 'Verified Clean' | 'Low Risk' | 'Review Recommended' | 'High Risk';
  flaggedCount: number;
  criticalCount: number;
  flags: string[];
};

export function computeIntegrityScore(events: ProctorEvent[], policy: PolicyMode = 'standard'): IntegritySummary {
  const cfg = POLICY_MULTIPLIER[policy];
  let penalty = 0;
  const counts = new Map<string, number>();
  let criticalCount = 0;

  for (const e of events) {
    if (e.severity === 'info') { continue; }
    penalty += e.penalty;
    counts.set(e.label, (counts.get(e.label) ?? 0) + 1);
    if (e.severity === 'critical' || e.severity === 'high') { criticalCount += 1; }
  }

  const score = Math.max(0, Math.min(100, 100 - penalty));
  const tier: IntegritySummary['tier'] =
    score >= cfg.passFloor && criticalCount === 0
      ? 'Verified Clean'
      : score >= cfg.warnFloor
        ? 'Low Risk'
        : score >= 50
          ? 'Review Recommended'
          : 'High Risk';

  const flags = [...counts.entries()].map(([label, n]) => (n > 1 ? `${label} (${n}x)` : label));
  const flaggedCount = events.filter((e) => e.severity !== 'info').length;
  return { score, tier, flaggedCount, criticalCount, flags };
}

export type EnvironmentScan = {
  virtualCameras: string[];
  multiMonitor: boolean;
  screenWidth: number;
  viewportRatio: number;
};

export async function scanEnvironment(): Promise<EnvironmentScan> {
  const virtualCameras: string[] = [];
  if (typeof navigator !== 'undefined' && navigator.mediaDevices?.enumerateDevices) {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      for (const d of devices) {
        if (d.kind === 'videoinput' && d.label && VIRTUAL_CAM_RE.test(d.label)) {
          virtualCameras.push(d.label);
        }
      }
    } catch { /* permission not granted yet */ }
  }
  const win = typeof window !== 'undefined' ? window : null;
  const scr = win?.screen as (Screen & { isExtended?: boolean }) | undefined;
  const multiMonitor = Boolean(scr?.isExtended);
  const screenWidth = scr?.availWidth || 1;
  const viewportRatio = win ? Math.min(1, win.innerWidth / screenWidth) : 1;
  return { virtualCameras, multiMonitor, screenWidth, viewportRatio };
}

export function attachProctorGuards(opts: {
  onViolation: (type: ProctorEventType, detail: string) => void;
  blockClipboard?: boolean;
  monitorFullscreen?: boolean;
}): () => void {
  const { onViolation, blockClipboard = true, monitorFullscreen = true } = opts;
  let lastBlur = 0;
  let lastResize = 0;
  let lastIdleReset = Date.now();
  let idleFlagged = false;

  const onVisibility = () => {
    if (document.hidden) { onViolation('tab_switch', 'Browser tab hidden or switched away.'); }
  };
  const onBlur = () => {
    const now = Date.now();
    if (now - lastBlur < 1500) { return; }
    lastBlur = now;
    onViolation('window_blur', 'Interview window lost OS focus.');
  };
  const onFullscreen = () => {
    if (monitorFullscreen && !document.fullscreenElement) {
      onViolation('fullscreen_exit', 'Exited mandatory fullscreen mode.');
    }
  };
  const onCopy = (e: ClipboardEvent) => {
    if (blockClipboard) { e.preventDefault(); }
    onViolation('copy_attempt', 'Blocked copy attempt inside interview room.');
  };
  const onCut = (e: ClipboardEvent) => {
    if (blockClipboard) { e.preventDefault(); }
    onViolation('cut_attempt', 'Blocked cut attempt inside interview room.');
  };
  const onPaste = (e: ClipboardEvent) => {
    if (blockClipboard) { e.preventDefault(); }
    onViolation('paste_attempt', 'Blocked external paste into interview response.');
  };
  const onDrop = (e: DragEvent) => {
    if (blockClipboard) { e.preventDefault(); }
    onViolation('drop_attempt', 'Blocked drag-and-drop injection.');
  };
  const onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
    onViolation('context_menu', 'Blocked right-click context menu.');
  };
  const onKeyDown = (e: KeyboardEvent) => {
    lastIdleReset = Date.now();
    idleFlagged = false;
    const key = e.key.toLowerCase();
    const ctrlOrMeta = e.ctrlKey || e.metaKey;
    if (e.key === 'PrintScreen') {
      onViolation('print_screen', 'Detected PrintScreen screenshot shortcut.');
      return;
    }
    if (
      e.key === 'F12' ||
      (ctrlOrMeta && e.shiftKey && ['i', 'j', 'c'].includes(key)) ||
      (ctrlOrMeta && key === 'u')
    ) {
      e.preventDefault();
      onViolation('devtools_shortcut', `Blocked shortcut (${e.key}).`);
    }
  };
  const onResize = () => {
    const now = Date.now();
    if (now - lastResize < 2500) { return; }
    lastResize = now;
    const ratio = window.innerWidth / Math.max(1, window.screen.availWidth || 1);
    if (ratio < 0.68) {
      onViolation('resize_anomaly', `Viewport narrowed to ${Math.round(ratio * 100)}% of screen width.`);
    }
  };

  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('blur', onBlur);
  document.addEventListener('fullscreenchange', onFullscreen);
  document.addEventListener('copy', onCopy);
  document.addEventListener('cut', onCut);
  document.addEventListener('paste', onPaste);
  document.addEventListener('drop', onDrop);
  document.addEventListener('contextmenu', onContextMenu);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onResize);

  const idleTimer = window.setInterval(() => {
    if (!idleFlagged && Date.now() - lastIdleReset > 45_000) {
      idleFlagged = true;
      onViolation('extended_idle', 'No keyboard activity for 45+ seconds.');
    }
  }, 10_000);

  return () => {
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('blur', onBlur);
    document.removeEventListener('fullscreenchange', onFullscreen);
    document.removeEventListener('copy', onCopy);
    document.removeEventListener('cut', onCut);
    document.removeEventListener('paste', onPaste);
    document.removeEventListener('drop', onDrop);
    document.removeEventListener('contextmenu', onContextMenu);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', onResize);
    window.clearInterval(idleTimer);
  };
}
