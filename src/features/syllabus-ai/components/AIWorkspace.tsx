'use client';

import { Markdown } from '@/components/ai/Markdown';
import { type Attachment, MAX_FILES, readFile } from '@/components/ai/files';
import {
  Archive,
  ArrowDown,
  ArrowUp,
  Bookmark,
  Brain,
  Check,
  Copy,
  Download,
  FileCode2,
  FileText,
  Globe,
  Image as ImageIcon,
  Menu,
  Mic,
  MicOff,
  PanelLeftClose,
  PanelLeftOpen,
  Pin,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AI_AGENTS, type AIAgent, type AgentId, getAgent, WELCOME_CHIPS } from '../agents/registry';
import { AgentAvatar } from '../effects/AgentAvatar';
import { BeamComposer } from '../effects/BeamComposer';
import { GooeyTools } from '../effects/GooeyTools';
import { MetalAction, StudioBadge } from '../effects/MetalAction';
import { ThinkingIndicator } from '../effects/ThinkingIndicator';
import { VoiceGlowComposer, useMicrophone } from '../effects/VoiceGlowComposer';
import { WaveTransition } from '../effects/WaveTransition';
import {
  AI_STORAGE_KEYS,
  MODEL_CATEGORIES,
  RESPONSE_LANGUAGES,
  type AIArtifact,
  type AIHealthStatus,
  type AIMemoryItem,
  type ChatConversation,
  type ChatMessage,
  type ModelCategory,
  type OpportunityCard,
  type ResponseLanguage,
} from '../types';
import { ArtifactWorkspace } from './ArtifactWorkspace';
import { OpportunityCardGrid } from './OpportunityCardGrid';
import { VoiceWorkspace } from './VoiceWorkspace';

const uid = () => Math.random().toString(36).slice(2, 10);
const titleOf = (t: string) => t.replace(/\s+/g, ' ').trim().slice(0, 44) || 'New chat';

function safeLoad<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') { return fallback; }
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeSave<T>(key: string, value: T): void {
  if (typeof window === 'undefined') { return; }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

function groupConversations(items: ChatConversation[]): { label: string; items: ChatConversation[] }[] {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const todayMs = startOfToday.getTime();
  const yesterdayMs = todayMs - 86_400_000;

  const pinned = items.filter((c) => c.pinned && !c.archived);
  const today = items.filter((c) => !c.pinned && !c.archived && c.updatedAt >= todayMs);
  const yesterday = items.filter((c) => !c.pinned && !c.archived && c.updatedAt < todayMs && c.updatedAt >= yesterdayMs);
  const older = items.filter((c) => !c.pinned && !c.archived && c.updatedAt < yesterdayMs);
  const archived = items.filter((c) => c.archived);

  return [
    { label: 'Pinned', items: pinned },
    { label: 'Today', items: today },
    { label: 'Yesterday', items: yesterday },
    { label: 'Older', items: older },
    { label: 'Archived', items: archived },
  ].filter((g) => g.items.length > 0);
}

export default function AIWorkspace() {
  const [hydrated, setHydrated] = useState(false);
  const [dark, setDark] = useState(false);
  const [authState, setAuthState] = useState<'checking' | 'signed-in' | 'signed-out'>('checking');
  const [signedInUser, setSignedInUser] = useState<{ fullName?: string; email?: string; role?: string } | null>(null);

  // Conversations & UI state
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [agentId, setAgentId] = useState<AgentId>('syllabus');
  const [modelCategory, setModelCategory] = useState<ModelCategory>('auto');
  const [responseLanguage, setResponseLanguage] = useState<ResponseLanguage>('auto');
  const [tempChat, setTempChat] = useState(false);
  const [tempMessages, setTempMessages] = useState<ChatMessage[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawer, setMobileDrawer] = useState(false);
  const [showArchived, setShowArchived] = useState(false);

  // Composer state
  const [input, setInput] = useState('');
  const [focused, setFocused] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [deepResearch, setDeepResearch] = useState(false);
  const [files, setFiles] = useState<Attachment[]>([]);
  const [readingFiles, setReadingFiles] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [dictating, setDictating] = useState(false);

  // Generation state
  const [busy, setBusy] = useState(false);
  const [streamText, setStreamText] = useState('');
  const [activityLabel, setActivityLabel] = useState('');
  const [error, setError] = useState('');
  const [health, setHealth] = useState<AIHealthStatus | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Overlays: Voice Mode, Studio Artifact, Memory Modal
  const [voiceMode, setVoiceMode] = useState(false);
  const voiceBtnRef = useRef<HTMLButtonElement | null>(null);
  const [artifact, setArtifact] = useState<AIArtifact | null>(null);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [memoryEnabled, setMemoryEnabled] = useState(true);
  const [memories, setMemories] = useState<AIMemoryItem[]>([]);
  const [newMemLabel, setNewMemLabel] = useState('');
  const [newMemVal, setNewMemVal] = useState('');

  // Message copy indicator & scroll tracking
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const recogRef = useRef<{ stop: () => void } | null>(null);

  // Shared voice-glow microphone hook
  const mic = useMicrophone();

  const agent = useMemo(() => getAgent(agentId), [agentId]);

  useEffect(() => {
    setConversations(safeLoad<ChatConversation[]>(AI_STORAGE_KEYS.chats, []));
    setMemories(safeLoad<AIMemoryItem[]>(AI_STORAGE_KEYS.memory, []));
    setSidebarOpen(safeLoad<boolean>(AI_STORAGE_KEYS.sidebar, true));
    setResponseLanguage(safeLoad<ResponseLanguage>(AI_STORAGE_KEYS.language, 'auto'));
    setHydrated(true);

    const checkDark = () => {
      const isDark =
        document.documentElement.classList.contains('dark') ||
        window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      setDark(Boolean(isDark));
    };
    checkDark();
    const obs = new MutationObserver(checkDark);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });

    void fetch('/api/auth/session', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { profile?: { fullName?: string; email?: string; role?: string } | null }) => {
        if (d?.profile) {
          setSignedInUser(d.profile);
          setAuthState('signed-in');
        } else {
          setSignedInUser(null);
          setAuthState('signed-out');
        }
      })
      .catch(() => {
        setAuthState('signed-out');
      });

    void fetch('/api/ai/chat', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: AIHealthStatus) => setHealth(d))
      .catch(() => setHealth({ ok: false }));

    return () => {
      obs.disconnect();
      abortRef.current?.abort();
      recogRef.current?.stop();
      mic.stop();
    };
  }, []);

  // Keyboard shortcuts: Ctrl/Cmd+K search, Escape close menus
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSidebarOpen(true);
        window.setTimeout(() => searchInputRef.current?.focus(), 60);
      } else if (e.key === 'Escape') {
        setToolsOpen(false);
        setMemoryOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) { return; }
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [input]);

  const persistConversations = useCallback((next: ChatConversation[]) => {
    setConversations(next);
    safeSave(AI_STORAGE_KEYS.chats, next.slice(0, 80));
  }, []);

  const persistMemories = useCallback((next: AIMemoryItem[]) => {
    setMemories(next);
    safeSave(AI_STORAGE_KEYS.memory, next);
  }, []);

  const activeConversation = useMemo(
    () => (tempChat ? null : conversations.find((c) => c.id === activeId) ?? null),
    [tempChat, conversations, activeId]
  );

  const visibleMessages = tempChat ? tempMessages : activeConversation?.messages ?? [];

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...conversations]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .filter((c) => {
        if (!showArchived && c.archived) { return false; }
        if (!q) { return true; }
        return c.title.toLowerCase().includes(q) || c.messages.some((m) => m.content.toLowerCase().includes(q));
      });
  }, [conversations, searchQuery, showArchived]);

  const grouped = useMemo(() => groupConversations(filteredConversations), [filteredConversations]);

  const scrollToBottom = useCallback((force = false) => {
    const el = scrollRef.current;
    if (!el) { return; }
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (force || dist < 140) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    scrollToBottom(false);
  }, [visibleMessages.length, streamText, scrollToBottom]);

  const buildMemoryContext = useCallback(() => {
    if (!memoryEnabled || tempChat) { return ''; }
    const parts: string[] = [];
    for (const m of memories.slice(0, 12)) {
      parts.push(`${m.label}: ${m.value}`);
    }
    try {
      const cidRaw = window.localStorage.getItem('syllabus-career-id-v1');
      if (cidRaw) {
        const p = JSON.parse(cidRaw) as {
          fullName?: string; headline?: string; skills?: { name: string }[]; targetRoles?: string[];
        };
        if (p.headline) { parts.push(`Career headline: ${p.headline}`); }
        if (Array.isArray(p.skills) && p.skills.length) { parts.push(`Skills: ${p.skills.map((s) => s.name).join(', ')}`); }
        if (Array.isArray(p.targetRoles) && p.targetRoles.length) { parts.push(`Target roles: ${p.targetRoles.join(', ')}`); }
      }
    } catch { /* ignore */ }
    return parts.join('\n').slice(0, 3500);
  }, [memoryEnabled, tempChat, memories]);

  const fetchRealCards = useCallback(async (hint: AIAgent['toolHint'], queryText: string): Promise<OpportunityCard[]> => {
    if (!hint) { return []; }
    try {
      const res = await fetch(`/api/ai/tools?type=${encodeURIComponent(hint)}&q=${encodeURIComponent(queryText.slice(0, 60))}`, { cache: 'no-store' });
      if (!res.ok) { return []; }
      const d = (await res.json()) as { cards?: OpportunityCard[] };
      return Array.isArray(d.cards) ? d.cards : [];
    } catch {
      return [];
    }
  }, []);

  const attachFiles = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList).slice(0, MAX_FILES - files.length);
    if (!incoming.length) { return; }
    setReadingFiles(true);
    setError('');
    try {
      const parsed = await Promise.all(incoming.map((f) => readFile(f)));
      setFiles((prev) => [...prev, ...parsed].slice(0, MAX_FILES));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read attached file.');
    } finally {
      setReadingFiles(false);
    }
  };

  const sendMessage = useCallback(async (rawText?: string, overrideAgentId?: AgentId): Promise<string> => {
    const activeAgent = overrideAgentId ? getAgent(overrideAgentId) : agent;
    if (overrideAgentId) { setAgentId(overrideAgentId); }

    const userText = (rawText ?? input).trim();
    if ((!userText && files.length === 0) || busy) { return ''; }

    setError('');
    setToolsOpen(false);
    const attached = [...files];
    setFiles([]);
    if (!rawText) { setInput(''); }

    const docBlocks = attached
      .filter((f) => f.kind === 'doc' && f.text)
      .map((f) => `\n\n--- FILE: ${f.name} ---\n${f.text}\n--- END FILE ---`)
      .join('');
    const images = attached.filter((f) => f.kind === 'image' && f.image).map((f) => f.image!);

    const userMsg: ChatMessage = {
      id: uid(),
      role: 'user',
      content: `${userText || 'Please review the attached files.'}${docBlocks}`,
      shown: userText || `Attached ${attached.length} file(s)`,
      agentId: activeAgent.id,
      createdAt: Date.now(),
      files: attached.map((f) => ({ name: f.name, kind: f.kind })),
      images: images.length ? images : undefined,
    };

    let convId = activeId;
    let nextMessages: ChatMessage[] = [...visibleMessages, userMsg];

    if (tempChat) {
      setTempMessages(nextMessages);
    } else {
      if (!convId || !conversations.some((c) => c.id === convId)) {
        convId = uid();
        const created: ChatConversation = {
          id: convId,
          title: titleOf(userText || attached[0]?.name || 'New chat'),
          agentId: activeAgent.id,
          updatedAt: Date.now(),
          messages: nextMessages,
        };
        setActiveId(convId);
        persistConversations([created, ...conversations]);
      } else {
        const updated = conversations.map((c) =>
          c.id === convId ? { ...c, agentId: activeAgent.id, updatedAt: Date.now(), messages: nextMessages } : c
        );
        persistConversations(updated);
      }
    }

    setBusy(true);
    setStreamText('');
    setActivityLabel(deepResearch ? 'Structuring research brief…' : activeAgent.activityText);

    // Fetch real platform opportunity/course/test cards in parallel (zero hallucination!)
    const lowerQ = userText.toLowerCase();
    const inferredHint: AIAgent['toolHint'] =
      activeAgent.toolHint ??
      (lowerQ.includes('internship') ? 'internships'
        : lowerQ.includes('hackathon') || lowerQ.includes('competition') ? 'hackathons'
        : lowerQ.includes('course') ? 'courses'
        : lowerQ.includes('mock test') || lowerQ.includes('quiz') ? 'tests'
        : lowerQ.includes('job') ? 'jobs' : undefined);

    const cardsPromise = fetchRealCards(inferredHint, userText);

    const controller = new AbortController();
    abortRef.current = controller;
    let finalReply = '';
    let cards: OpportunityCard[] = [];
    let modelUsed = '';

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: activeAgent.id,
          selectedModel: modelCategory,
          language: responseLanguage,
          deepResearch: deepResearch || modelCategory === 'deep-research',
          context: buildMemoryContext(),
          messages: nextMessages.slice(-20).map((m) => ({
            role: m.role,
            content: m.content,
            images: m.images,
          })),
        }),
      });

      modelUsed = res.headers.get('x-syllabus-model') ?? '';
      cards = await cardsPromise;

      if (!res.ok || !res.body) {
        if (res.status === 401) {
          setAuthState('signed-out');
          setError('Your session expired. Please sign in to continue using Syllabus AI.');
          setBusy(false);
          setStreamText('');
          return '';
        }
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        const msg = errData.error || `AI backend returned HTTP ${res.status}.`;
        finalReply = cards.length
          ? `Here are **real matching items** fetched directly from Syllabus (note: live AI text generation is currently unavailable — ${msg}).`
          : '';
        if (!cards.length) {
          setError(msg);
          setBusy(false);
          setStreamText('');
          return '';
        }
      } else {
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        while (true) {
          const { done, value } = await reader.read();
          if (done) { break; }
          finalReply += dec.decode(value, { stream: true });
          setStreamText(finalReply);
        }
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        cards = await cardsPromise;
        if (cards.length) {
          finalReply = 'Showing verified Syllabus platform records below. Live AI chat generation could not be reached right now.';
        } else {
          setError('Could not reach Sarvam AI. Sign in and set SARVAM_API_KEY in .env.local.');
          setBusy(false);
          setStreamText('');
          return '';
        }
      }
    } finally {
      abortRef.current = null;
    }

    if (finalReply.trim() || cards.length) {
      const assistantMsg: ChatMessage = {
        id: uid(),
        role: 'assistant',
        content: finalReply || 'No text response returned.',
        agentId: activeAgent.id,
        modelUsed: modelUsed || undefined,
        createdAt: Date.now(),
        cards: cards.length ? cards : undefined,
      };
      nextMessages = [...nextMessages, assistantMsg];
      if (tempChat) {
        setTempMessages(nextMessages);
      } else if (convId) {
        setConversations((prev) => {
          const updated = prev.map((c) =>
            c.id === convId ? { ...c, updatedAt: Date.now(), messages: nextMessages } : c
          );
          safeSave(AI_STORAGE_KEYS.chats, updated.slice(0, 80));
          return updated;
        });
      }
    }

    setStreamText('');
    setBusy(false);
    setActivityLabel('');
    return finalReply;
  }, [agent, input, files, busy, activeId, visibleMessages, tempChat, conversations, persistConversations, deepResearch, fetchRealCards, modelCategory, responseLanguage, buildMemoryContext]);

  const stopGeneration = () => {
    abortRef.current?.abort();
    const partial = streamText.trim();
    if (partial) {
      const assistantMsg: ChatMessage = {
        id: uid(),
        role: 'assistant',
        content: `${partial}\n\n_(Generation stopped)_`,
        agentId: agent.id,
        createdAt: Date.now(),
      };
      if (tempChat) {
        setTempMessages((prev) => [...prev, assistantMsg]);
      } else if (activeId) {
        setConversations((prev) => {
          const updated = prev.map((c) =>
            c.id === activeId ? { ...c, updatedAt: Date.now(), messages: [...c.messages, assistantMsg] } : c,
          );
          safeSave(AI_STORAGE_KEYS.chats, updated.slice(0, 80));
          return updated;
        });
      }
    }
    setStreamText('');
    setBusy(false);
    setActivityLabel('');
  };

  const newChat = () => {
    abortRef.current?.abort();
    setBusy(false);
    setStreamText('');
    setError('');
    setActiveId(null);
    setTempMessages([]);
    setMobileDrawer(false);
    textareaRef.current?.focus();
  };

  const toggleDictation = async () => {
    if (dictating) {
      recogRef.current?.stop();
      mic.stop();
      setDictating(false);
      return;
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string; continuous: boolean; interimResults: boolean;
        start: () => void; stop: () => void;
        onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
        onend: (() => void) | null;
        onerror: (() => void) | null;
      };
      webkitSpeechRecognition?: new () => {
        lang: string; continuous: boolean; interimResults: boolean;
        start: () => void; stop: () => void;
        onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
        onend: (() => void) | null;
        onerror: (() => void) | null;
      };
    };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) {
      setError('Voice dictation is not supported in this browser.');
      return;
    }
    await mic.start();
    const r = new Ctor();
    r.lang = 'en-IN';
    r.continuous = true;
    r.interimResults = true;
    recogRef.current = r;
    r.onresult = (ev) => {
      let chunk = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) { chunk += ev.results[i][0].transcript + ' '; }
      }
      if (chunk) { setInput((prev) => `${prev}${prev ? ' ' : ''}${chunk.trim()}`); }
    };
    r.onend = () => { setDictating(false); mic.stop(); };
    r.onerror = () => { setDictating(false); mic.stop(); };
    setDictating(true);
    r.start();
  };

  const openInStudio = (msg: ChatMessage) => {
    const isCode = msg.content.includes('```');
    setArtifact({
      id: uid(),
      title: isCode ? 'Code Draft' : `${getAgent(msg.agentId ?? agentId).name} Note`,
      kind: deepResearch ? 'report' : isCode ? 'code' : 'document',
      content: msg.content,
      updatedAt: Date.now(),
    });
  };

  const exportConversation = () => {
    const lines = visibleMessages.map((m) => `### ${m.role === 'user' ? 'You' : getAgent(m.agentId ?? agentId).name}\n\n${m.shown ?? m.content}\n`);
    const blob = new Blob([lines.join('\n---\n\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${titleOf(activeConversation?.title ?? 'syllabus-ai-chat').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const speakMessage = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) { return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[#*`]/g, '').slice(0, 1000));
    u.lang = 'en-IN';
    window.speechSynthesis.speak(u);
  };

  const updateFeedback = (msgId: string, fb: 'up' | 'down') => {
    if (tempChat || !activeConversation) { return; }
    persistConversations(
      conversations.map((c) =>
        c.id === activeConversation.id
          ? { ...c, messages: c.messages.map((m) => (m.id === msgId ? { ...m, feedback: fb } : m)) }
          : c
      )
    );
  };

  const toggleSaveMsg = (msgId: string) => {
    if (tempChat || !activeConversation) { return; }
    persistConversations(
      conversations.map((c) =>
        c.id === activeConversation.id
          ? { ...c, messages: c.messages.map((m) => (m.id === msgId ? { ...m, saved: !m.saved } : m)) }
          : c
      )
    );
  };

  const renderComposer = (centered = false) => (
    <div
      className={`w-full ${centered ? 'mx-auto max-w-3xl' : 'mx-auto max-w-4xl'}`}
      onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
      onDragLeave={() => setDragActive(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragActive(false);
        if (e.dataTransfer.files?.length) { void attachFiles(e.dataTransfer.files); }
      }}
    >
      <VoiceGlowComposer
        stream={mic.stream}
        active={dictating || busy}
        processing={busy}
        dark={dark}
        type="default"
        strength={0.55}
      >
        <BeamComposer active={focused || busy || dragActive} dark={dark} size="md" colorVariant="ocean" strength={busy ? 0.8 : 0.45}>
          <div className={`rounded-3xl border bg-white p-3.5 shadow-[0_12px_36px_rgba(15,23,42,0.06)] transition sm:p-4 dark:bg-[#181D26] ${dragActive ? 'border-[#2563EB]' : 'border-[#DCE4F0] dark:border-white/10'}`}>
            {/* Attachment Previews */}
            {(files.length > 0 || readingFiles) && (
              <div className="mb-2 flex flex-wrap gap-1.5 px-1">
                {files.map((f) => (
                  <span key={f.id} className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE4EB] bg-[#F4F5F8] px-2.5 py-1 text-xs text-[#1A1A1C] dark:border-white/10 dark:bg-white/10 dark:text-slate-200">
                    {f.kind === 'image' ? <ImageIcon className="size-3.5 text-[#864FFE]" /> : <FileText className="size-3.5 text-[#864FFE]" />}
                    <span className="max-w-[140px] truncate">{f.name}</span>
                    <button type="button" aria-label={`Remove ${f.name}`} onClick={() => setFiles((p) => p.filter((x) => x.id !== f.id))} className="cursor-pointer opacity-60 hover:opacity-100">
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
                {readingFiles && <ThinkingIndicator state="working" size={20} dark={dark} label="Reading file…" />}
              </div>
            )}

            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onChange={(e) => setInput(e.target.value)}
              onPaste={(e) => {
                const imgs = Array.from(e.clipboardData.files ?? []).filter((f) => f.type.startsWith('image/'));
                if (imgs.length) { void attachFiles(imgs); }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage();
                }
              }}
              placeholder="Ask Syllabus AI anything..."
              aria-label="Message Syllabus AI"
              className="w-full resize-none bg-transparent px-2.5 py-2 text-[16px] leading-relaxed text-[#0F172A] placeholder:text-[#64748B]/75 focus:outline-none dark:text-white dark:placeholder:text-slate-400"
            />

            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <GooeyTools
                  open={toolsOpen}
                  fill={dark ? '#181D26' : '#FFFFFF'}
                  trigger={
                    <button
                      type="button"
                      aria-label="Open AI tools"
                      aria-expanded={toolsOpen}
                      onClick={() => setToolsOpen((o) => !o)}
                      className="grid size-9 cursor-pointer place-items-center rounded-full border border-[#DFE4EB] bg-white text-[#1A1A1C] hover:bg-[#F4F2FE] dark:border-white/15 dark:bg-[#181D26] dark:text-slate-100"
                    >
                      <Plus className={`size-4 transition ${toolsOpen ? 'rotate-45' : ''}`} />
                    </button>
                  }
                  items={[
                    { id: 'doc', label: 'Upload document', icon: <FileText className="size-4" />, x: 0, y: -52, onClick: () => { setToolsOpen(false); fileInputRef.current?.click(); } },
                    { id: 'img', label: 'Upload image', icon: <ImageIcon className="size-4" />, x: 46, y: -42, onClick: () => { setToolsOpen(false); imageInputRef.current?.click(); } },
                    { id: 'res', label: 'Deep Research', icon: <Globe className="size-4" />, x: 76, y: 0, active: deepResearch, onClick: () => { setDeepResearch((v) => !v); setToolsOpen(false); } },
                    { id: 'code', label: 'Coding Assistant', icon: <FileCode2 className="size-4" />, x: -46, y: -42, onClick: () => { setAgentId('coding'); setToolsOpen(false); } },
                  ]}
                />

                <button
                  type="button"
                  onClick={() => setDeepResearch((v) => !v)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    deepResearch
                      ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] dark:bg-[#2563EB]/20 dark:text-blue-300'
                      : 'border-[#DCE4F0] text-[#475569] hover:bg-[#F1F5F9] dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10'
                  }`}
                >
                  <Globe className="size-3.5" />
                  <span className="hidden sm:inline">Deep Research</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void toggleDictation()}
                  aria-label={dictating ? 'Stop voice dictation' : 'Start voice dictation'}
                  className={`grid size-9 cursor-pointer place-items-center rounded-full border transition ${
                    dictating
                      ? 'border-red-400 bg-red-50 text-red-600'
                      : 'border-[#DFE4EB] text-[#5F636B] hover:bg-[#F4F5F8] dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10'
                  }`}
                >
                  {dictating ? <MicOff className="size-4" /> : <Mic className="size-4" />}
                </button>

                {busy ? (
                  <button
                    type="button"
                    onClick={stopGeneration}
                    aria-label="Stop generation"
                    className="grid size-9 cursor-pointer place-items-center rounded-full bg-[#1A1A1C] text-white dark:bg-white dark:text-black"
                  >
                    <Square className="size-3.5 fill-current" />
                  </button>
                ) : (
                  <MetalAction variant="circle" preset="chromatic" dark={dark} strength={0.7}>
                    <button
                      type="button"
                      disabled={!input.trim() && files.length === 0}
                      onClick={() => void sendMessage()}
                      aria-label="Send message"
                      className="grid size-9 cursor-pointer place-items-center rounded-full bg-[#1A1A1C] text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-black"
                    >
                      <ArrowUp className="size-4" />
                    </button>
                  </MetalAction>
                )}
              </div>
            </div>
          </div>
        </BeamComposer>
      </VoiceGlowComposer>

      <input ref={fileInputRef} type="file" hidden multiple accept=".pdf,.doc,.docx,.txt,.md,.csv,.json,.py,.js,.ts,.java,.cpp,.c,.sql" onChange={(e) => { if (e.target.files) { void attachFiles(e.target.files); } e.target.value = ''; }} />
      <input ref={imageInputRef} type="file" hidden multiple accept="image/*" onChange={(e) => { if (e.target.files) { void attachFiles(e.target.files); } e.target.value = ''; }} />
    </div>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#F9FAFB] text-[#1A1A1C] dark:bg-[#13171E] dark:text-slate-100">
      <div className="flex items-center justify-between gap-2 px-3 py-3">
        <Link href="/dashboard/student" className="text-sm font-bold tracking-tight">Syllabus AI</Link>
        <div className="flex items-center gap-1">
          <button type="button" onClick={newChat} aria-label="New chat" className="grid size-8 cursor-pointer place-items-center rounded-lg hover:bg-[#EAECEB] dark:hover:bg-white/10">
            <Plus className="size-4" />
          </button>
          <button type="button" onClick={() => { setSidebarOpen(false); setMobileDrawer(false); safeSave(AI_STORAGE_KEYS.sidebar, false); }} aria-label="Close sidebar" className="grid size-8 cursor-pointer place-items-center rounded-lg hover:bg-[#EAECEB] dark:hover:bg-white/10">
            <PanelLeftClose className="size-4" />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="px-3 pb-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-2 size-3.5 text-[#5F636B]" />
          <input
            ref={searchInputRef}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chats (Ctrl+K)"
            className="w-full rounded-xl border border-[#DFE4EB] bg-white py-1.5 pl-8 pr-2.5 text-xs focus:border-[#864FFE] focus:outline-none dark:border-white/10 dark:bg-[#181D26]"
          />
        </div>
      </div>

      {/* Agents Strip — all 10 built-in agents */}
      <div className="px-3 py-2">
        <p className="mb-1.5 px-1 text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
          Syllabus AI Agents ({AI_AGENTS.length})
        </p>
        <div className="grid max-h-[210px] grid-cols-2 gap-1.5 overflow-y-auto pr-0.5">
          {AI_AGENTS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => { setAgentId(a.id); setMobileDrawer(false); }}
              className={`flex cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[12.5px] transition ${
                agentId === a.id
                  ? 'bg-[#EFF6FF] font-semibold text-[#1D4ED8] ring-1 ring-blue-200 dark:bg-[#2563EB]/20 dark:text-blue-300 dark:ring-blue-500/30'
                  : 'text-[#475569] hover:bg-[#E2E8F0]/60 dark:text-slate-300 dark:hover:bg-white/10'
              }`}
            >
              <AgentAvatar type={a.avatar} state={agentId === a.id && busy ? 'working' : 'default'} size={18} dark={dark} interactive={false} label={a.name} />
              <span className="truncate">{a.shortLabel}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Conversation History */}
      <div className="flex-1 space-y-3 overflow-y-auto px-2 py-2">
        {grouped.length === 0 ? (
          <p className="px-2 py-4 text-center text-xs text-[#5F636B] dark:text-slate-400">
            {hydrated ? 'No conversations yet.' : 'Loading history…'}
          </p>
        ) : (
          grouped.map((g) => (
            <div key={g.label}>
              <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-[#5F636B] dark:text-slate-400">{g.label}</p>
              <div className="space-y-0.5">
                {g.items.map((c) => (
                  <div
                    key={c.id}
                    className={`group flex items-center justify-between gap-1 rounded-xl px-2.5 py-2 text-xs transition ${
                      activeId === c.id && !tempChat
                        ? 'bg-[#EAECEB] font-semibold text-[#1A1A1C] dark:bg-white/15 dark:text-white'
                        : 'text-[#5F636B] hover:bg-[#EAECEB]/60 dark:text-slate-300 dark:hover:bg-white/5'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => { setTempChat(false); setActiveId(c.id); setAgentId(c.agentId); setMobileDrawer(false); }}
                      className="min-w-0 flex-1 cursor-pointer truncate text-left"
                    >
                      {c.title}
                    </button>
                    <div className="hidden shrink-0 items-center gap-0.5 group-hover:flex">
                      <button
                        type="button"
                        aria-label="Pin chat"
                        onClick={() => persistConversations(conversations.map((x) => (x.id === c.id ? { ...x, pinned: !x.pinned } : x)))}
                        className="cursor-pointer rounded p-0.5 hover:bg-black/10"
                      >
                        <Pin className="size-3" />
                      </button>
                      <button
                        type="button"
                        aria-label="Archive chat"
                        onClick={() => persistConversations(conversations.map((x) => (x.id === c.id ? { ...x, archived: !x.archived } : x)))}
                        className="cursor-pointer rounded p-0.5 hover:bg-black/10"
                      >
                        <Archive className="size-3" />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete chat"
                        onClick={() => {
                          persistConversations(conversations.filter((x) => x.id !== c.id));
                          if (activeId === c.id) { setActiveId(null); }
                        }}
                        className="cursor-pointer rounded p-0.5 text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer controls */}
      <div className="space-y-1 border-t border-[#DFE4EB] p-2.5 text-xs dark:border-white/10">
        <button type="button" onClick={() => setShowArchived((v) => !v)} className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[#5F636B] hover:bg-[#EAECEB] dark:text-slate-300 dark:hover:bg-white/10">
          <span className="inline-flex items-center gap-2"><Archive className="size-3.5" /> Archived</span>
          <span>{conversations.filter((c) => c.archived).length}</span>
        </button>
        <button type="button" onClick={() => setMemoryOpen(true)} className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[#5F636B] hover:bg-[#EAECEB] dark:text-slate-300 dark:hover:bg-white/10">
          <span className="inline-flex items-center gap-2"><Brain className="size-3.5" /> AI Memory</span>
          <span>{memoryEnabled ? memories.length : 'Off'}</span>
        </button>
      </div>
    </div>
  );

  const mainChatView = (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-[#FCFCFD] dark:bg-[#0F1217]">
      {/* Compact Header */}
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-[#DFE4EB]/80 bg-white/90 px-3 py-2.5 backdrop-blur sm:px-4 dark:border-white/10 dark:bg-[#0F1217]/90">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileDrawer(true)}
            className="grid size-8 cursor-pointer place-items-center rounded-lg hover:bg-[#F4F5F8] lg:hidden dark:hover:bg-white/10"
          >
            <Menu className="size-4" />
          </button>
          {!sidebarOpen && (
            <button
              type="button"
              aria-label="Open sidebar"
              onClick={() => { setSidebarOpen(true); safeSave(AI_STORAGE_KEYS.sidebar, true); }}
              className="hidden size-8 cursor-pointer place-items-center rounded-lg hover:bg-[#F4F5F8] lg:grid dark:hover:bg-white/10"
            >
              <PanelLeftOpen className="size-4" />
            </button>
          )}
          <div className="flex items-center gap-2">
            <span className="text-[15px] font-semibold text-[#0F172A] dark:text-white">{agent.name}</span>
            <StudioBadge dark={dark}>AI</StudioBadge>
            {health && (
              <span
                className={`hidden items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold md:inline-flex ${
                  health.ok
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300'
                }`}
              >
                <span className={`size-1.5 rounded-full ${health.ok ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                {health.ok ? 'Sarvam-105B Live' : 'API Key Needed'}
              </span>
            )}
          </div>
          <select
            aria-label="Sarvam model selector"
            value={modelCategory}
            onChange={(e) => setModelCategory(e.target.value as ModelCategory)}
            className="hidden rounded-lg border border-[#DFE4EB] bg-transparent px-2 py-1 text-xs font-medium text-[#5F636B] focus:outline-none sm:block dark:border-white/15 dark:text-slate-300"
          >
            {MODEL_CATEGORIES.map((m) => (
              <option key={m.id} value={m.id} className="text-black">{m.label}</option>
            ))}
          </select>
          <select
            aria-label="Response language"
            value={responseLanguage}
            onChange={(e) => {
              const lang = e.target.value as ResponseLanguage;
              setResponseLanguage(lang);
              safeSave(AI_STORAGE_KEYS.language, lang);
            }}
            className="hidden rounded-lg border border-[#DFE4EB] bg-transparent px-2 py-1 text-xs font-medium text-[#5F636B] focus:outline-none md:block dark:border-white/15 dark:text-slate-300"
          >
            {RESPONSE_LANGUAGES.map((l) => (
              <option key={l.id} value={l.id} className="text-black">{l.label}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => { setTempChat((v) => !v); setActiveId(null); setTempMessages([]); }}
            className={`hidden cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition sm:inline-flex ${
              tempChat ? 'border-[#864FFE] bg-[#F4F2FE] text-[#6D1FE2]' : 'border-[#DFE4EB] text-[#5F636B] dark:border-white/15 dark:text-slate-300'
            }`}
          >
            <Sparkles className="size-3" /> {tempChat ? 'Temporary' : 'Temp Chat'}
          </button>
          {visibleMessages.length > 0 && (
            <button
              type="button"
              onClick={exportConversation}
              aria-label="Export conversation"
              className="grid size-8 cursor-pointer place-items-center rounded-lg border border-[#DFE4EB] text-[#5F636B] hover:bg-[#F4F5F8] dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10"
            >
              <Download className="size-3.5" />
            </button>
          )}
          <MetalAction variant="button" preset="silver" dark={dark} strength={0.55}>
            <button
              ref={voiceBtnRef}
              type="button"
              onClick={() => setVoiceMode(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#1A1A1C] px-3 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-black"
            >
              <Mic className="size-3.5" />
              <span className="hidden sm:inline">Talk to Syllabus</span>
            </button>
          </MetalAction>
        </div>
      </header>

      {/* Main Content Area */}
      <div
        ref={scrollRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          setShowScrollBtn(el.scrollHeight - el.scrollTop - el.clientHeight > 220);
        }}
        className="relative flex-1 overflow-y-auto px-4 py-6 sm:px-6"
      >
        {visibleMessages.length === 0 && !busy ? (
          <div className="mx-auto flex h-full max-w-4xl flex-col items-center justify-center py-8 text-center">
            <AgentAvatar type={agent.avatar} state="default" size={76} dark={dark} interactive label={agent.name} />
            <h1 className="mt-6 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-5xl dark:text-white">
              Your future starts with a question.
            </h1>
            <p className="mt-3 text-base text-[#475569] dark:text-slate-400">
              {signedInUser?.fullName ? `Welcome back, ${signedInUser.fullName.split(' ')[0]} · ` : ''}
              Learn. Explore. Build. Achieve. · Powered by Sarvam-105B
            </p>

            {/* Centered Welcome Composer */}
            <div className="mt-8 w-full text-left">{renderComposer(true)}</div>

            {/* Crisp Starter Chips */}
            <div className="mt-6 flex max-w-3xl flex-wrap justify-center gap-2.5">
              {WELCOME_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => void sendMessage(chip.prompt, chip.agentId)}
                  className="cursor-pointer rounded-full border border-[#DCE4F0] bg-white px-4 py-2 text-[13px] font-medium text-[#0F172A] shadow-2xs transition hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] dark:border-white/15 dark:bg-[#181D26] dark:text-slate-200 dark:hover:bg-white/10"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {health && !health.ok && (
              <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-800/40 dark:bg-amber-950/40 dark:text-amber-200">
                Add <code className="font-semibold">SARVAM_API_KEY</code> to <code>.env.local</code> to activate live Sarvam-105B responses — real Syllabus opportunity &amp; course cards work right now.
              </p>
            )}
          </div>
        ) : (
          <div className="mx-auto max-w-4xl space-y-7 pb-10">
            {visibleMessages.map((m, idx) => {
              const isLast = idx === visibleMessages.length - 1;
              if (m.role === 'user') {
                return (
                  <div key={m.id} className="flex flex-col items-end gap-1.5">
                    {m.files?.length ? (
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {m.files.map((f, i) => (
                          <span key={i} className="inline-flex items-center gap-1 rounded-xl border border-[#DFE4EB] bg-white px-2.5 py-1 text-xs text-[#5F636B] dark:border-white/10 dark:bg-[#181D26]">
                            {f.kind === 'image' ? <ImageIcon className="size-3.5 text-[#864FFE]" /> : <FileText className="size-3.5 text-[#864FFE]" />}
                            {f.name}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    <div className="max-w-[85%] rounded-3xl rounded-br-md bg-gradient-to-r from-[#2563EB] to-[#4F46E5] px-5 py-3 text-[15.5px] leading-relaxed whitespace-pre-wrap text-white shadow-sm">
                      {m.shown ?? m.content}
                    </div>
                  </div>
                );
              }

              const msgAgent = getAgent(m.agentId ?? agentId);
              return (
                <div key={m.id} className="flex gap-3">
                  <div className="mt-0.5 shrink-0">
                    <AgentAvatar type={msgAgent.avatar} state="default" size={32} dark={dark} interactive={false} label={msgAgent.name} />
                  </div>
                  <div className="min-w-0 flex-1 text-[#1A1A1C] dark:text-slate-100">
                    {m.modelUsed && (
                      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#5F636B] dark:text-slate-400">
                        {msgAgent.name} · {m.modelUsed}
                      </p>
                    )}
                    <Markdown text={m.content} />
                    {m.cards && <OpportunityCardGrid cards={m.cards} />}
                    <div className="mt-2 flex flex-wrap items-center gap-1 text-[#5F636B] dark:text-slate-400">
                      <button type="button" aria-label="Copy response" onClick={() => { void navigator.clipboard.writeText(m.content).then(() => { setCopiedId(m.id); window.setTimeout(() => setCopiedId(null), 1500); }); }} className="cursor-pointer rounded-lg p-1.5 hover:bg-[#F4F5F8] dark:hover:bg-white/10">
                        {copiedId === m.id ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
                      </button>
                      <button type="button" aria-label="Read aloud" onClick={() => speakMessage(m.content)} className="cursor-pointer rounded-lg p-1.5 hover:bg-[#F4F5F8] dark:hover:bg-white/10">
                        <Volume2 className="size-3.5" />
                      </button>
                      <button type="button" aria-label="Helpful" onClick={() => updateFeedback(m.id, 'up')} className={`cursor-pointer rounded-lg p-1.5 hover:bg-[#F4F5F8] dark:hover:bg-white/10 ${m.feedback === 'up' ? 'text-emerald-600' : ''}`}>
                        <ThumbsUp className="size-3.5" />
                      </button>
                      <button type="button" aria-label="Not helpful" onClick={() => updateFeedback(m.id, 'down')} className={`cursor-pointer rounded-lg p-1.5 hover:bg-[#F4F5F8] dark:hover:bg-white/10 ${m.feedback === 'down' ? 'text-red-500' : ''}`}>
                        <ThumbsDown className="size-3.5" />
                      </button>
                      <button type="button" aria-label="Save response" onClick={() => toggleSaveMsg(m.id)} className={`cursor-pointer rounded-lg p-1.5 hover:bg-[#F4F5F8] dark:hover:bg-white/10 ${m.saved ? 'text-[#864FFE]' : ''}`}>
                        <Bookmark className="size-3.5" />
                      </button>
                      <button type="button" onClick={() => openInStudio(m)} className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium hover:bg-[#F4F5F8] dark:hover:bg-white/10">
                        <FileCode2 className="size-3" /> Open in Studio
                      </button>
                      {isLast && !busy && (
                        <button type="button" aria-label="Regenerate" onClick={() => {
                          const prevUser = [...visibleMessages].reverse().find((x) => x.role === 'user');
                          if (prevUser) { void sendMessage(prevUser.shown ?? prevUser.content); }
                        }} className="cursor-pointer rounded-lg p-1.5 hover:bg-[#F4F5F8] dark:hover:bg-white/10">
                          <RotateCcw className="size-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {busy && (
              <div aria-live="polite" className="flex gap-3">
                <div className="mt-0.5 shrink-0">
                  <ThinkingIndicator state={deepResearch ? 'weaving' : agent.orbState} size={32} dark={dark} />
                </div>
                <div className="min-w-0 flex-1 text-[15.5px] leading-relaxed">
                  {streamText ? (
                    <Markdown text={streamText} />
                  ) : (
                    <p className="pt-1.5 text-sm text-[#475569] dark:text-slate-400">{activityLabel || agent.activityText}</p>
                  )}
                </div>
              </div>
            )}

            {error && (
              <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300">
                {error}
              </div>
            )}
          </div>
        )}

        {showScrollBtn && (
          <button
            type="button"
            aria-label="Scroll to bottom"
            onClick={() => scrollToBottom(true)}
            className="absolute bottom-6 left-1/2 z-20 grid size-10 -translate-x-1/2 cursor-pointer place-items-center rounded-full border border-[#DCE4F0] bg-white shadow-lg hover:bg-[#EFF6FF] hover:text-[#2563EB] dark:border-white/15 dark:bg-[#181D26]"
          >
            <ArrowDown className="size-4" />
          </button>
        )}
      </div>

      {/* Bottom Composer when in active chat */}
      {(visibleMessages.length > 0 || busy) && (
        <div className="shrink-0 bg-gradient-to-t from-[#FCFCFD] via-[#FCFCFD] to-transparent px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 sm:px-6 dark:from-[#0F1217] dark:via-[#0F1217]">
          {renderComposer(false)}
          <p className="mt-1.5 text-center text-[10px] text-[#5F636B] dark:text-slate-500">
            Syllabus AI can make mistakes. Verify critical deadlines and citations.
          </p>
        </div>
      )}
    </div>
  );

  if (authState === 'checking') {
    return (
      <div className="flex h-dvh w-full flex-col items-center justify-center gap-4 bg-[#F8FAFC] dark:bg-[#0F1217]">
        <ThinkingIndicator state="working" size={64} dark={dark} />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Checking your Syllabus session…</p>
      </div>
    );
  }

  if (authState === 'signed-out') {
    return (
      <div className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#EEF2FF] px-4 py-12 dark:from-[#0F1217] dark:via-[#111827] dark:to-[#0F172A]">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-blue-500/15 blur-3xl"
        />
        <div className="relative w-full max-w-xl rounded-3xl border border-blue-100 bg-white/95 p-8 text-center shadow-[0_24px_70px_rgba(37,99,235,0.12)] backdrop-blur sm:p-10 dark:border-white/10 dark:bg-[#13171E]/95">
          <div className="mx-auto flex justify-center">
            <AgentAvatar type="clover" state="default" size={72} dark={dark} interactive label="Syllabus AI" />
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
            Sign In Required
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl dark:text-white">
            Sign in to use Syllabus AI
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Unlock all 10 Sarvam-105B agents — Study Tutor, Coding AI, Resume Reviewer, Interview Coach, Internship Finder, and Voice Mode — tied securely to your Syllabus account.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            {['Study Tutor', 'Coding AI', 'Resume Review', 'Mock Interview', 'Voice Mode', 'Multilingual'].map((label) => (
              <span key={label} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 dark:border-white/10 dark:bg-white/5">
                {label}
              </span>
            ))}
          </div>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/login?next=/ai"
              className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#2563EB] to-[#4F46E5] px-7 py-3 text-sm font-bold text-white shadow-md transition hover:opacity-95"
            >
              Sign in to continue
            </Link>
            <Link
              href="/signup?next=/ai"
              className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-7 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-white"
            >
              Create free account
            </Link>
          </div>
          <Link href="/" className="mt-6 inline-block text-xs font-semibold text-slate-500 hover:text-[#2563EB]">
            ← Back to Syllabus Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#FCFCFD] dark:bg-[#0F1217]">
      {/* Desktop Sidebar */}
      {sidebarOpen && (
        <aside className="hidden h-full w-72 shrink-0 border-r border-[#DCE4F0] lg:block dark:border-white/10">
          {sidebarContent}
        </aside>
      )}

      {/* Mobile Slide-Out Sidebar */}
      {mobileDrawer && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 max-w-[82vw] border-r border-[#DFE4EB] shadow-2xl dark:border-white/10">
            {sidebarContent}
          </div>
          <button type="button" aria-label="Close navigation" className="flex-1 bg-black/40" onClick={() => setMobileDrawer(false)} />
        </div>
      )}

      {/* Main Workspace with Distortion Waves Transition into Voice Mode */}
      <div className="relative flex min-w-0 flex-1 overflow-hidden">
        <WaveTransition
          revealed={voiceMode}
          source={voiceBtnRef}
          type="center"
          className="flex h-full w-full"
          revealedContent={
            <VoiceWorkspace
              agentName={agent.name}
              dark={dark}
              micStream={mic.stream}
              onStartMic={async () => { await mic.start(); }}
              onStopMic={mic.stop}
              onTranscriptSend={(text) => sendMessage(text)}
              onClose={() => setVoiceMode(false)}
            />
          }
        >
          <div className="flex h-full w-full">
            {mainChatView}
            {artifact && (
              <div className="hidden h-full w-[420px] shrink-0 xl:block">
                <ArtifactWorkspace artifact={artifact} onChange={setArtifact} onClose={() => setArtifact(null)} />
              </div>
            )}
          </div>
        </WaveTransition>
      </div>

      {/* Mobile Artifact Overlay */}
      {artifact && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <ArtifactWorkspace artifact={artifact} onChange={setArtifact} onClose={() => setArtifact(null)} />
        </div>
      )}

      {/* AI Memory Controls Modal */}
      {memoryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#DFE4EB] bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#13171E]">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#1A1A1C] dark:text-white">AI Memory &amp; Personalisation</h2>
              <button type="button" onClick={() => setMemoryOpen(false)} aria-label="Close memory dialog" className="cursor-pointer rounded-lg p-1 hover:bg-[#F4F5F8] dark:hover:bg-white/10">
                <X className="size-4" />
              </button>
            </div>
            <label className="mt-4 flex items-center justify-between rounded-xl bg-[#F4F5F8] p-3 text-xs font-medium dark:bg-white/5">
              <span>Use saved memory in replies</span>
              <input type="checkbox" checked={memoryEnabled} onChange={(e) => setMemoryEnabled(e.target.checked)} className="size-4 accent-[#864FFE]" />
            </label>
            <div className="mt-4 max-h-44 space-y-2 overflow-y-auto">
              {memories.length === 0 ? (
                <p className="text-xs text-[#5F636B]">No custom memories saved yet.</p>
              ) : (
                memories.map((m) => (
                  <div key={m.id} className="flex items-center justify-between rounded-xl border border-[#DFE4EB] px-3 py-2 text-xs dark:border-white/10">
                    <div><strong>{m.label}:</strong> {m.value}</div>
                    <button type="button" aria-label={`Delete ${m.label}`} onClick={() => persistMemories(memories.filter((x) => x.id !== m.id))} className="cursor-pointer text-red-500">
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <input value={newMemLabel} onChange={(e) => setNewMemLabel(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && newMemLabel.trim() && newMemVal.trim()) { persistMemories([{ id: uid(), label: newMemLabel.trim(), value: newMemVal.trim(), updatedAt: Date.now() }, ...memories]); setNewMemLabel(''); setNewMemVal(''); } }} placeholder="Label (e.g. Goal)" className="rounded-xl border border-[#DCE4F0] px-3 py-2 text-xs dark:border-white/15 dark:bg-[#181D26]" />
              <input value={newMemVal} onChange={(e) => setNewMemVal(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && newMemLabel.trim() && newMemVal.trim()) { persistMemories([{ id: uid(), label: newMemLabel.trim(), value: newMemVal.trim(), updatedAt: Date.now() }, ...memories]); setNewMemLabel(''); setNewMemVal(''); } }} placeholder="Value (e.g. SDE Intern)" className="rounded-xl border border-[#DCE4F0] px-3 py-2 text-xs dark:border-white/15 dark:bg-[#181D26]" />
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!newMemLabel.trim() || !newMemVal.trim()) { return; }
                  persistMemories([{ id: uid(), label: newMemLabel.trim(), value: newMemVal.trim(), updatedAt: Date.now() }, ...memories]);
                  setNewMemLabel('');
                  setNewMemVal('');
                }}
                className="flex-1 cursor-pointer rounded-full bg-gradient-to-r from-[#2563EB] to-[#4F46E5] py-2 text-xs font-semibold text-white hover:opacity-95"
              >
                Save Memory
              </button>
              {memories.length > 0 && (
                <button type="button" onClick={() => persistMemories([])} className="cursor-pointer rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-600">
                  Clear All
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
