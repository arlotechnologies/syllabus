'use client';

import { VoiceRingScreen, type VoiceOrbState } from '../effects/VoiceRingScreen';
import { Mic, MicOff, PhoneOff, Volume2, VolumeX, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

type RecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

export interface VoiceWorkspaceProps {
  agentName: string;
  dark: boolean;
  micStream: MediaStream | null;
  onStartMic: () => Promise<void>;
  onStopMic: () => void;
  onTranscriptSend: (text: string) => Promise<string>;
  onClose: () => void;
}

/**
 * Full-screen turn-based voice interface powered by `voice-ring` (`VoiceOrb type="ring"`),
 * browser SpeechRecognition, and SpeechSynthesis playback. Clearly labeled as turn-based.
 */
export function VoiceWorkspace({
  agentName,
  dark,
  micStream,
  onStartMic,
  onStopMic,
  onTranscriptSend,
  onClose,
}: VoiceWorkspaceProps) {
  const [voiceState, setVoiceState] = useState<VoiceOrbState>('idle');
  const [transcript, setTranscript] = useState('');
  const [reply, setReply] = useState('');
  const [muted, setMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [error, setError] = useState('');
  const recogRef = useRef<RecognitionLike | null>(null);
  const mountedRef = useRef(true);

  const stopAll = useCallback(() => {
    try { recogRef.current?.stop(); } catch { /* ignore */ }
    recogRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    onStopMic();
  }, [onStopMic]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopAll();
    };
  }, [stopAll]);

  const speakText = useCallback((text: string) => {
    if (!speakerOn || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (mountedRef.current) { setVoiceState('idle'); }
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[#*`]/g, '').slice(0, 700));
    u.lang = 'en-IN';
    u.onstart = () => { if (mountedRef.current) { setVoiceState('speaking'); } };
    u.onend = () => { if (mountedRef.current) { setVoiceState('idle'); } };
    u.onerror = () => { if (mountedRef.current) { setVoiceState('idle'); } };
    window.speechSynthesis.speak(u);
  }, [speakerOn]);

  const startListening = async () => {
    setError('');
    const w = window as unknown as {
      SpeechRecognition?: new () => RecognitionLike;
      webkitSpeechRecognition?: new () => RecognitionLike;
    };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) {
      setError('Speech recognition is not supported in this browser. Try Chrome or Edge.');
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    await onStartMic();
    setTranscript('');
    const recog = new Ctor();
    recog.lang = 'en-IN';
    recog.continuous = false;
    recog.interimResults = true;
    recogRef.current = recog;
    let finalBuf = '';

    recog.onresult = (ev) => {
      let interim = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) { finalBuf += ev.results[i][0].transcript + ' '; }
        else { interim += ev.results[i][0].transcript; }
      }
      if (mountedRef.current) { setTranscript((finalBuf + interim).trim()); }
    };

    recog.onerror = (ev) => {
      if (mountedRef.current) {
        setError(ev.error === 'not-allowed' ? 'Microphone permission denied.' : `Voice error: ${ev.error}`);
        setVoiceState('idle');
      }
      onStopMic();
    };

    recog.onend = async () => {
      onStopMic();
      const text = finalBuf.trim();
      if (!text || !mountedRef.current) {
        if (mountedRef.current && voiceState === 'listening') { setVoiceState('idle'); }
        return;
      }
      setVoiceState('processing');
      const answer = await onTranscriptSend(text);
      if (!mountedRef.current) { return; }
      setReply(answer);
      speakText(answer);
    };

    setVoiceState('listening');
    try { recog.start(); } catch { setError('Could not start microphone listening.'); setVoiceState('idle'); }
  };

  return (
    <div className="flex h-full min-h-[540px] flex-col justify-between bg-[#FCFCFD] p-6 text-[#1A1A1C] dark:bg-[#0F1217] dark:text-slate-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7C31F6] dark:text-[#A585FF]">
            Talk to Syllabus · Turn-based Voice
          </p>
          <p className="text-sm font-medium">{agentName}</p>
        </div>
        <button
          type="button"
          onClick={() => { stopAll(); onClose(); }}
          aria-label="Return to chat"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFE4EB] px-3.5 py-1.5 text-xs font-medium hover:bg-[#F4F5F8] dark:border-white/15 dark:hover:bg-white/10"
        >
          <X className="size-3.5" /> Return to chat
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-6 py-8">
        <VoiceRingScreen
          state={voiceState}
          stream={voiceState === 'listening' && !muted ? micStream : null}
          size={240}
          dark={dark}
        />
        <p className="text-xs font-semibold uppercase tracking-widest text-[#5F636B] dark:text-slate-400">
          {voiceState === 'idle' && 'Tap the mic to speak'}
          {voiceState === 'listening' && 'Listening…'}
          {voiceState === 'processing' && 'Thinking…'}
          {voiceState === 'speaking' && 'Speaking…'}
        </p>
        {transcript && (
          <p className="max-w-lg text-center text-base font-medium text-[#1A1A1C] dark:text-white">“{transcript}”</p>
        )}
        {reply && (
          <p className="line-clamp-4 max-w-xl text-center text-sm text-[#5F636B] dark:text-slate-300">{reply}</p>
        )}
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2 text-xs text-red-700 dark:bg-red-950/60 dark:text-red-300">
            {error}
          </p>
        )}
      </div>

      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
          onClick={() => setMuted((m) => !m)}
          className="grid size-12 cursor-pointer place-items-center rounded-full border border-[#DFE4EB] bg-white hover:bg-[#F4F5F8] dark:border-white/15 dark:bg-[#181D26]"
        >
          {muted ? <MicOff className="size-5 text-red-500" /> : <Mic className="size-5" />}
        </button>

        <button
          type="button"
          aria-label={voiceState === 'listening' ? 'Stop listening' : 'Start speaking'}
          onClick={() => {
            if (voiceState === 'listening') { recogRef.current?.stop(); }
            else { void startListening(); }
          }}
          className={`grid size-16 cursor-pointer place-items-center rounded-full text-white shadow-lg transition ${
            voiceState === 'listening' ? 'bg-red-500 hover:bg-red-600' : 'bg-[#864FFE] hover:bg-[#7C31F6]'
          }`}
        >
          {voiceState === 'listening' ? <MicOff className="size-7" /> : <Mic className="size-7" />}
        </button>

        <button
          type="button"
          aria-label={speakerOn ? 'Mute speaker' : 'Enable speaker'}
          onClick={() => {
            setSpeakerOn((s) => {
              if (s && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
              }
              return !s;
            });
          }}
          className="grid size-12 cursor-pointer place-items-center rounded-full border border-[#DFE4EB] bg-white hover:bg-[#F4F5F8] dark:border-white/15 dark:bg-[#181D26]"
        >
          {speakerOn ? <Volume2 className="size-5" /> : <VolumeX className="size-5 text-slate-400" />}
        </button>

        <button
          type="button"
          aria-label="End voice session"
          onClick={() => { stopAll(); onClose(); }}
          className="grid size-12 cursor-pointer place-items-center rounded-full bg-[#1A1A1C] text-white hover:bg-black dark:bg-white dark:text-black"
        >
          <PhoneOff className="size-5" />
        </button>
      </div>
    </div>
  );
}
