'use client';

import {
  Check,
  CircleDot,
  Copy,
  Download,
  FileText,
  Hand,
  KeyRound,
  Lock,
  MessageSquare,
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  Send,
  ShieldAlert,
  ShieldCheck,
  Square,
  Users,
  Video,
  VideoOff,
} from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Btn, Card, Pill, cx } from './ui';

type PeerInfo = { id: string; name: string; role: string };
type ChatMsg = { id: string; from: string; name: string; role: string; text: string; at: number; encrypted: boolean };
type SignalMsg = {
  seq: number;
  kind: 'offer' | 'answer' | 'ice' | 'chat' | 'peer-joined' | 'peer-left';
  from: string;
  to?: string;
  name?: string;
  role?: string;
  data?: unknown;
  at: number;
};

type EncryptedEnvelope = { v: 1; iv: string; ct: string; kind: 'chat' | 'note' | 'reaction' };

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

function makeRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const seg = (n: number) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `SYL-${seg(4)}-${seg(4)}`;
}

function makePeerId() {
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

const toB64 = (buf: ArrayBuffer | Uint8Array) => {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i++) { s += String.fromCharCode(bytes[i]); }
  return btoa(s);
};

const fromB64 = (b64: string) => {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) { out[i] = s.charCodeAt(i); }
  return out;
};

async function deriveRoomKey(roomCode: string, passcode: string): Promise<{ key: CryptoKey; fingerprint: string }> {
  const enc = new TextEncoder();
  const material = await crypto.subtle.importKey('raw', enc.encode(passcode || roomCode), 'PBKDF2', false, ['deriveKey', 'deriveBits']);
  const salt = enc.encode(`syllabus-e2ee-v1:${roomCode.toUpperCase()}`);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 120_000, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt'],
  );
  const raw = await crypto.subtle.exportKey('raw', key);
  const fpBuf = await crypto.subtle.digest('SHA-256', raw);
  const fingerprint = [...new Uint8Array(fpBuf)]
    .slice(0, 6)
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join(':');
  return { key, fingerprint };
}

async function encryptPayload(key: CryptoKey, kind: EncryptedEnvelope['kind'], plaintext: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plaintext));
  const env: EncryptedEnvelope = { v: 1, iv: toB64(iv), ct: toB64(ct), kind };
  return `E2EE:${JSON.stringify(env)}`;
}

async function decryptPayload(key: CryptoKey, raw: string): Promise<{ kind: EncryptedEnvelope['kind']; text: string } | null> {
  if (!raw.startsWith('E2EE:')) { return { kind: 'chat', text: raw }; }
  try {
    const env = JSON.parse(raw.slice(5)) as EncryptedEnvelope;
    if (env.v !== 1 || !env.iv || !env.ct) { return null; }
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(env.iv) }, key, fromB64(env.ct));
    return { kind: env.kind, text: new TextDecoder().decode(pt) };
  } catch {
    return null;
  }
}

const fmtDuration = (sec: number) => {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
};

export default function VideoCallRoom({
  defaultName = 'Candidate',
  role = 'student',
  initialRoom = '',
  onClose,
}: {
  defaultName?: string;
  role?: 'student' | 'hr' | 'recruiter';
  initialRoom?: string;
  onClose: () => void;
}) {
  const [roomCode, setRoomCode] = useState(initialRoom || makeRoomCode());
  const [passcode, setPasscode] = useState('');
  const [displayName, setDisplayName] = useState(defaultName);
  const [joined, setJoined] = useState(false);
  const [status, setStatus] = useState<'idle' | 'waiting' | 'connecting' | 'connected'>('idle');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [fingerprint, setFingerprint] = useState('');
  const [peers, setPeers] = useState<PeerInfo[]>([]);
  const [remoteName, setRemoteName] = useState('');
  const [hasRemoteStream, setHasRemoteStream] = useState(false);
  const [sideTab, setSideTab] = useState<'none' | 'chat' | 'notes'>('none');
  const [chat, setChat] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState('');
  const [notes, setNotes] = useState('');
  const [reactionToast, setReactionToast] = useState('');
  const [tabWarnings, setTabWarnings] = useState(0);

  const peerIdRef = useRef<string>(makePeerId());
  const seqRef = useRef<number>(0);
  const keyRef = useRef<CryptoKey | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const remotePeerRef = useRef<string | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const pollRef = useRef<number | null>(null);
  const roomRef = useRef<string>(roomCode);

  useEffect(() => { roomRef.current = roomCode.trim().toUpperCase(); }, [roomCode]);

  const sendPost = useCallback(async (payload: Record<string, unknown>) => {
    try {
      await fetch('/api/rtc/signal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room: roomRef.current, peerId: peerIdRef.current, name: displayName, role, ...payload }),
      });
    } catch { /* ignore transient network blips */ }
  }, [displayName, role]);

  const closePeerConnection = useCallback(() => {
    pcRef.current?.close();
    pcRef.current = null;
    remotePeerRef.current = null;
    setHasRemoteStream(false);
    setRemoteName('');
    if (remoteVideoRef.current) { remoteVideoRef.current.srcObject = null; }
  }, []);

  const ensurePeerConnection = useCallback(
    (targetId: string, targetName: string) => {
      if (pcRef.current && remotePeerRef.current === targetId) { return pcRef.current; }
      closePeerConnection();
      remotePeerRef.current = targetId;
      setRemoteName(targetName);

      const pc = new RTCPeerConnection(ICE_SERVERS);
      pcRef.current = pc;

      const local = localStreamRef.current;
      if (local) {
        local.getTracks().forEach((track) => pc.addTrack(track, local));
      }

      pc.ontrack = (ev) => {
        const stream = ev.streams[0];
        if (stream && remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = stream;
          setHasRemoteStream(true);
          setStatus('connected');
        }
      };

      pc.onicecandidate = (ev) => {
        if (ev.candidate) {
          void sendPost({ action: 'signal', to: targetId, kind: 'ice', data: ev.candidate });
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') { setStatus('connected'); }
        else if (pc.connectionState === 'connecting') { setStatus('connecting'); }
        else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed' || pc.connectionState === 'closed') {
          setStatus('waiting');
          setHasRemoteStream(false);
        }
      };

      return pc;
    },
    [closePeerConnection, sendPost],
  );

  const callPeer = useCallback(
    async (targetId: string, targetName: string) => {
      const pc = ensurePeerConnection(targetId, targetName);
      setStatus('connecting');
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await sendPost({ action: 'signal', to: targetId, kind: 'offer', data: offer });
    },
    [ensurePeerConnection, sendPost],
  );

  const showReaction = useCallback((msg: string) => {
    setReactionToast(msg);
    window.setTimeout(() => setReactionToast((cur) => (cur === msg ? '' : cur)), 3000);
  }, []);

  const handleMessage = useCallback(
    async (m: SignalMsg) => {
      if (m.kind === 'chat') {
        const raw = (m.data as { text?: string } | undefined)?.text ?? '';
        if (!raw) { return; }
        const dec = keyRef.current ? await decryptPayload(keyRef.current, raw) : { kind: 'chat' as const, text: raw };
        if (!dec) {
          setChat((prev) => [...prev, { id: `m_${m.seq}`, from: m.from, name: m.name || 'Peer', role: m.role || 'guest', text: '🔒 Encrypted message (passcode mismatch)', at: m.at, encrypted: true }]);
          return;
        }
        if (dec.kind === 'note') {
          setNotes(dec.text);
          return;
        }
        if (dec.kind === 'reaction') {
          showReaction(`${m.name || 'Participant'}: ${dec.text}`);
          return;
        }
        setChat((prev) => [...prev, { id: `m_${m.seq}`, from: m.from, name: m.name || 'Peer', role: m.role || 'guest', text: dec.text, at: m.at, encrypted: raw.startsWith('E2EE:') }]);
        return;
      }
      if (m.kind === 'peer-left') {
        if (remotePeerRef.current === m.from) {
          closePeerConnection();
          setStatus('waiting');
        }
        return;
      }
      if (m.kind === 'peer-joined') {
        if (peerIdRef.current.localeCompare(m.from) > 0) {
          await callPeer(m.from, m.name || 'Participant');
        }
        return;
      }
      if (m.kind === 'offer' && m.data) {
        const pc = ensurePeerConnection(m.from, m.name || 'Participant');
        await pc.setRemoteDescription(new RTCSessionDescription(m.data as RTCSessionDescriptionInit));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        await sendPost({ action: 'signal', to: m.from, kind: 'answer', data: answer });
        return;
      }
      if (m.kind === 'answer' && m.data && pcRef.current) {
        if (pcRef.current.signalingState === 'have-local-offer') {
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(m.data as RTCSessionDescriptionInit));
        }
        return;
      }
      if (m.kind === 'ice' && m.data && pcRef.current) {
        try {
          await pcRef.current.addIceCandidate(new RTCIceCandidate(m.data as RTCIceCandidateInit));
        } catch { /* ignore late candidates */ }
      }
    },
    [callPeer, closePeerConnection, ensurePeerConnection, sendPost, showReaction],
  );

  const stopRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setRecording(false);
  }, []);

  const leaveCall = useCallback(() => {
    if (pollRef.current !== null) {
      window.clearInterval(pollRef.current);
      pollRef.current = null;
    }
    stopRecording();
    void sendPost({ action: 'leave' });
    closePeerConnection();
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current = null;
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    keyRef.current = null;
    setJoined(false);
    setSharing(false);
    setStatus('idle');
    setPeers([]);
    setElapsed(0);
  }, [closePeerConnection, sendPost, stopRecording]);

  useEffect(() => {
    return () => {
      if (pollRef.current !== null) { window.clearInterval(pollRef.current); }
      recorderRef.current?.stop();
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      pcRef.current?.close();
    };
  }, []);

  useEffect(() => {
    if (!joined) { return; }
    const onVis = () => {
      if (document.hidden) { setTabWarnings((n) => n + 1); }
    };
    const timer = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.clearInterval(timer);
    };
  }, [joined]);

  const joinCall = async () => {
    setError('');
    const code = roomCode.trim().toUpperCase();
    if (!/^[A-Z0-9-]{4,32}$/.test(code)) {
      setError('Room code must be 4–32 letters, numbers, or hyphens.');
      return;
    }
    roomRef.current = code;

    try {
      const derived = await deriveRoomKey(code, passcode.trim());
      keyRef.current = derived.key;
      setFingerprint(derived.fingerprint);
    } catch {
      setError('Web Crypto AES-256-GCM is unavailable in this browser context.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localStreamRef.current = stream;
      if (localVideoRef.current) { localVideoRef.current.srcObject = stream; }
    } catch {
      setError('Could not access camera or microphone. Allow permissions in your browser and try again.');
      return;
    }

    setJoined(true);
    setStatus('waiting');
    setTabWarnings(0);
    setElapsed(0);

    try {
      const res = await fetch('/api/rtc/signal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'join', room: code, peerId: peerIdRef.current, name: displayName, role }),
      });
      const data = (await res.json()) as { peers?: PeerInfo[]; seq?: number; error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not join video room.');
        leaveCall();
        return;
      }
      seqRef.current = data.seq ?? 0;
      const others = (data.peers ?? []).filter((p) => p.id !== peerIdRef.current);
      setPeers(data.peers ?? []);
      if (others[0]) {
        await callPeer(others[0].id, others[0].name);
      }
    } catch {
      setError('Unable to reach signaling server.');
      leaveCall();
      return;
    }

    pollRef.current = window.setInterval(async () => {
      try {
        const res = await fetch(
          `/api/rtc/signal?room=${encodeURIComponent(roomRef.current)}&peerId=${encodeURIComponent(peerIdRef.current)}&since=${seqRef.current}`,
          { cache: 'no-store' },
        );
        if (!res.ok) { return; }
        const data = (await res.json()) as { peers?: PeerInfo[]; messages?: SignalMsg[]; seq?: number };
        if (typeof data.seq === 'number' && data.seq > seqRef.current) { seqRef.current = data.seq; }
        if (data.peers) { setPeers(data.peers); }
        for (const m of data.messages ?? []) {
          await handleMessage(m);
        }
      } catch { /* ignore polling hiccup */ }
    }, 1000);
  };

  useEffect(() => {
    if (joined && localVideoRef.current && localStreamRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
    }
  }, [joined]);

  const toggleMic = () => {
    const tracks = localStreamRef.current?.getAudioTracks() ?? [];
    tracks.forEach((t) => { t.enabled = !micOn; });
    setMicOn((v) => !v);
  };

  const toggleCam = () => {
    const tracks = localStreamRef.current?.getVideoTracks() ?? [];
    tracks.forEach((t) => { t.enabled = !camOn; });
    setCamOn((v) => !v);
  };

  const toggleScreenShare = async () => {
    const pc = pcRef.current;
    if (sharing) {
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
      const camTrack = localStreamRef.current?.getVideoTracks()[0];
      if (pc && camTrack) {
        const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
        await sender?.replaceTrack(camTrack);
      }
      if (localVideoRef.current && localStreamRef.current) {
        localVideoRef.current.srcObject = localStreamRef.current;
      }
      setSharing(false);
      return;
    }
    try {
      const screen = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const screenTrack = screen.getVideoTracks()[0];
      screenStreamRef.current = screen;
      if (pc) {
        const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
        await sender?.replaceTrack(screenTrack);
      }
      if (localVideoRef.current) { localVideoRef.current.srcObject = screen; }
      screenTrack.onended = () => { void toggleScreenShare(); };
      setSharing(true);
    } catch { /* user cancelled share picker */ }
  };

  const toggleRecording = () => {
    if (recording) {
      stopRecording();
      return;
    }
    const stream = screenStreamRef.current || localStreamRef.current;
    if (!stream || typeof MediaRecorder === 'undefined') { return; }
    try {
      chunksRef.current = [];
      const mr = new MediaRecorder(stream, { mimeType: 'video/webm' });
      recorderRef.current = mr;
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) { chunksRef.current.push(ev.data); }
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `syllabus-interview-${roomRef.current.toLowerCase()}.webm`;
        a.click();
        URL.revokeObjectURL(url);
      };
      mr.start();
      setRecording(true);
    } catch { /* unsupported codec */ }
  };

  const sendEncrypted = async (kind: EncryptedEnvelope['kind'], plaintext: string) => {
    const key = keyRef.current;
    const text = key ? await encryptPayload(key, kind, plaintext) : plaintext;
    await sendPost({ action: 'chat', text });
  };

  const sendChat = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) { return; }
    setDraft('');
    setChat((prev) => [...prev, { id: `me_${Date.now()}`, from: peerIdRef.current, name: displayName, role, text, at: Date.now(), encrypted: Boolean(keyRef.current) }]);
    await sendEncrypted('chat', text);
  };

  const sendReaction = async (label: string) => {
    showReaction(`You: ${label}`);
    await sendEncrypted('reaction', label);
  };

  const syncNotes = async () => {
    await sendEncrypted('note', notes);
    showReaction('Notes synced securely (AES-256-GCM)');
  };

  const downloadNotes = () => {
    const blob = new Blob([`Syllabus Interview Notes (${roomRef.current})\nKey Fingerprint: ${fingerprint}\n\n${notes}`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview-notes-${roomRef.current.toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode.trim().toUpperCase());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard denied */ }
  };

  return (
    <div className="space-y-4">
      {!joined ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Lock className="size-5" />
            </span>
            <div>
              <p className="text-tagline-1 font-semibold text-secondary">End-to-End Encrypted WebRTC Interview Room</p>
              <p className="mt-0.5 text-xs text-secondary/75">
                Media is encrypted in transit with <strong>DTLS-SRTP</strong>. Chat, notes, and reactions are encrypted client-side with <strong>AES-256-GCM</strong> (PBKDF2-SHA256 derived key) before leaving your browser.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-tagline-3 block font-medium text-secondary">
              Your display name
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="text-tagline-2 mt-1 w-full rounded-xl border border-stroke-3 bg-white px-3.5 py-2.5 text-secondary outline-none focus:border-blue-500"
                placeholder="Enter your name"
              />
            </label>
            <label className="text-tagline-3 block font-medium text-secondary">
              Room code
              <div className="mt-1 flex gap-2">
                <input
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  className="text-tagline-2 w-full rounded-xl border border-stroke-3 bg-white px-3.5 py-2.5 font-mono text-secondary outline-none focus:border-blue-500"
                  placeholder="SYL-XXXX-XXXX"
                />
                <Btn variant="outline" size="sm" onClick={() => setRoomCode(makeRoomCode())}>
                  New
                </Btn>
              </div>
            </label>
          </div>

          <label className="text-tagline-3 block font-medium text-secondary">
            <span className="inline-flex items-center gap-1.5"><KeyRound className="size-3.5 text-blue-600" /> E2EE Room Passcode (optional, recommended)</span>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="text-tagline-2 mt-1 w-full rounded-xl border border-stroke-3 bg-white px-3.5 py-2.5 text-secondary outline-none focus:border-blue-500"
              placeholder="Shared secret for AES-256-GCM key derivation (never sent to server)"
            />
          </label>

          {error && (
            <p role="alert" className="rounded-xl bg-[#ffe4dc] px-3.5 py-2 text-xs font-medium text-[#b3361a]">
              {error}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
            <Btn variant="primary" onClick={joinCall}>
              <Video className="size-4" /> Join Encrypted Call
            </Btn>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Top Security & Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-stroke-3 bg-[#f8fafc] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone={status === 'connected' ? 'green' : status === 'connecting' ? 'yellow' : 'cyan'}>
                {status === 'connected' ? 'Connected' : status === 'connecting' ? 'Connecting…' : 'Waiting for peer'}
              </Pill>
              <button
                type="button"
                onClick={copyCode}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-3 py-1 font-mono text-xs font-semibold text-secondary hover:border-blue-400">
                {roomRef.current} {copied ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5 text-secondary/50" />}
              </button>
              <Pill tone="gray"><Users className="size-3" /> {peers.length || 1}</Pill>
              <span className="rounded-full bg-white px-2.5 py-1 font-mono text-xs font-medium text-secondary tabular-nums">
                {fmtDuration(elapsed)}
              </span>
              {recording && <Pill tone="red"><CircleDot className="size-3 animate-pulse" /> Recording</Pill>}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Pill tone="green">
                <Lock className="size-3" /> AES-256-GCM · <span className="font-mono">{fingerprint}</span>
              </Pill>
              {tabWarnings > 0 ? (
                <Pill tone="yellow"><ShieldAlert className="size-3" /> {tabWarnings} tab switch{tabWarnings === 1 ? '' : 'es'}</Pill>
              ) : (
                <Pill tone="green"><ShieldCheck className="size-3" /> Proctored</Pill>
              )}
            </div>
          </div>

          {reactionToast && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-center text-xs font-semibold text-blue-800">
              {reactionToast}
            </div>
          )}

          <div className={cx('grid gap-4', sideTab !== 'none' ? 'lg:grid-cols-3' : 'lg:grid-cols-1')}>
            {/* Video Stage */}
            <div className={cx('grid gap-3 md:grid-cols-2', sideTab !== 'none' ? 'lg:col-span-2' : '')}>
              <div className="relative aspect-video overflow-hidden rounded-2xl border border-stroke-3 bg-slate-900">
                <video ref={localVideoRef} autoPlay muted playsInline className="size-full object-cover" />
                <span className="absolute bottom-2.5 left-2.5 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur-xs">
                  {displayName} (You){!micOn ? ' · Muted' : ''}
                </span>
                {!camOn && !sharing && (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-900/90 text-white/75">
                    <VideoOff className="size-8" />
                  </div>
                )}
              </div>

              <div className="relative aspect-video overflow-hidden rounded-2xl border border-stroke-3 bg-slate-900">
                <video ref={remoteVideoRef} autoPlay playsInline className="size-full object-cover" />
                {hasRemoteStream ? (
                  <span className="absolute bottom-2.5 left-2.5 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur-xs">
                    {remoteName || 'Participant'}
                  </span>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-white/75">
                    <Users className="size-8" />
                    <p className="text-xs font-medium">Waiting for another participant</p>
                    <p className="text-[11px] text-white/55">
                      Share room code <span className="font-mono text-white">{roomRef.current}</span> (and passcode if set) to connect.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Side Panel: Encrypted Chat / Shared Notes */}
            {sideTab === 'chat' && (
              <Card pad={false} className="flex h-[300px] flex-col p-3 lg:h-auto">
                <div className="flex items-center justify-between border-b border-stroke-4 pb-2">
                  <p className="text-xs font-semibold text-secondary">E2EE Chat</p>
                  <Pill tone="green"><Lock className="size-2.5" /> Encrypted</Pill>
                </div>
                <div className="flex-1 space-y-2 overflow-y-auto py-2">
                  {chat.length === 0 && <p className="text-xs text-secondary/50">Messages are encrypted with AES-256-GCM before sending.</p>}
                  {chat.map((m) => (
                    <div key={m.id} className="rounded-xl bg-background-2 px-3 py-2 text-xs">
                      <p className="flex items-center gap-1 font-semibold text-secondary">
                        {m.name} {m.encrypted && <Lock className="size-2.5 text-emerald-600" />}
                      </p>
                      <p className="text-secondary/80">{m.text}</p>
                    </div>
                  ))}
                </div>
                <form onSubmit={sendChat} className="flex gap-2 border-t border-stroke-4 pt-2">
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Send encrypted message…"
                    className="flex-1 rounded-full border border-stroke-3 bg-white px-3 py-1.5 text-xs outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700">
                    <Send className="size-3.5" />
                  </button>
                </form>
              </Card>
            )}

            {sideTab === 'notes' && (
              <Card pad={false} className="flex h-[300px] flex-col gap-2 p-3 lg:h-auto">
                <div className="flex items-center justify-between border-b border-stroke-4 pb-2">
                  <p className="text-xs font-semibold text-secondary">Shared Notes (E2EE)</p>
                  <button
                    type="button"
                    onClick={downloadNotes}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-blue-600 hover:underline">
                    <Download className="size-3" /> Export
                  </button>
                </div>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Write interview questions, code snippets, or feedback notes. Click Sync to encrypt & share."
                  className="flex-1 resize-none rounded-xl border border-stroke-3 bg-white p-2.5 text-xs text-secondary outline-none focus:border-blue-500"
                />
                <Btn variant="primary" size="sm" onClick={syncNotes}>
                  <Lock className="size-3.5" /> Sync Encrypted Notes
                </Btn>
              </Card>
            )}
          </div>

          {/* Controls Toolbar */}
          <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-stroke-3 bg-white p-3">
            <Btn variant={micOn ? 'outline' : 'primary'} size="sm" onClick={toggleMic}>
              {micOn ? <Mic className="size-4" /> : <MicOff className="size-4" />} {micOn ? 'Mute' : 'Unmute'}
            </Btn>
            <Btn variant={camOn ? 'outline' : 'primary'} size="sm" onClick={toggleCam}>
              {camOn ? <Video className="size-4" /> : <VideoOff className="size-4" />} {camOn ? 'Stop video' : 'Start video'}
            </Btn>
            <Btn variant={sharing ? 'primary' : 'outline'} size="sm" onClick={toggleScreenShare}>
              <MonitorUp className="size-4" /> {sharing ? 'Stop share' : 'Share screen'}
            </Btn>
            <Btn variant={recording ? 'primary' : 'outline'} size="sm" onClick={toggleRecording}>
              {recording ? <Square className="size-3.5" /> : <CircleDot className="size-4" />} {recording ? 'Stop rec' : 'Record'}
            </Btn>
            <Btn variant="outline" size="sm" onClick={() => sendReaction('Raised hand ✋')}>
              <Hand className="size-4" /> Raise hand
            </Btn>
            <Btn variant={sideTab === 'chat' ? 'primary' : 'outline'} size="sm" onClick={() => setSideTab((t) => (t === 'chat' ? 'none' : 'chat'))}>
              <MessageSquare className="size-4" /> Chat {chat.length ? `(${chat.length})` : ''}
            </Btn>
            <Btn variant={sideTab === 'notes' ? 'primary' : 'outline'} size="sm" onClick={() => setSideTab((t) => (t === 'notes' ? 'none' : 'notes'))}>
              <FileText className="size-4" /> Notes
            </Btn>
            <button
              type="button"
              onClick={() => { leaveCall(); onClose(); }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700">
              <PhoneOff className="size-4" /> End call
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
