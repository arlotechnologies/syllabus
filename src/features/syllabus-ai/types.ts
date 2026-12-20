import type { AgentId } from './agents/registry';

export type ModelCategory = 'auto' | 'chat' | 'advanced' | 'deep-research';
export type ResponseLanguage =
  | 'auto'
  | 'English'
  | 'Telugu'
  | 'Hindi'
  | 'Tamil'
  | 'Kannada'
  | 'Malayalam'
  | 'Bengali'
  | 'Marathi'
  | 'Gujarati'
  | 'Punjabi'
  | 'Odia';

export interface OpportunityCard {
  id: string;
  kind: 'internship' | 'job' | 'hackathon' | 'course' | 'test';
  title: string;
  subtitle: string;
  meta: string;
  tags: string[];
  href: string;
  source: string;
}

export interface ChatAttachmentMeta {
  name: string;
  kind: 'doc' | 'image';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  shown?: string;
  agentId?: AgentId;
  modelUsed?: string;
  createdAt: number;
  files?: ChatAttachmentMeta[];
  images?: string[];
  cards?: OpportunityCard[];
  feedback?: 'up' | 'down';
  saved?: boolean;
}

export interface ChatConversation {
  id: string;
  title: string;
  agentId: AgentId;
  pinned?: boolean;
  archived?: boolean;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface AIMemoryItem {
  id: string;
  label: string;
  value: string;
  updatedAt: number;
}

export interface AIArtifact {
  id: string;
  title: string;
  kind: 'document' | 'code' | 'roadmap' | 'report';
  language?: string;
  content: string;
  updatedAt: number;
}

export interface AIHealthStatus {
  ok: boolean;
  provider?: 'sarvam';
  model?: string;
  models?: string[];
  webSearchConfigured?: boolean;
  voiceEnabled?: boolean;
  reason?: string;
}

export const MODEL_CATEGORIES: {
  id: ModelCategory;
  label: string;
  modelTag: string;
  reasoningSupported: boolean;
  desc: string;
}[] = [
  { id: 'auto', label: 'Syllabus Auto', modelTag: 'Smart routing', reasoningSupported: true, desc: 'Picks Chat vs Advanced Sarvam-105B automatically' },
  { id: 'chat', label: 'Syllabus Chat', modelTag: 'sarvam-105b-conversations', reasoningSupported: false, desc: 'Fast multilingual chat & voice (32K)' },
  { id: 'advanced', label: 'Syllabus Advanced', modelTag: 'sarvam-105b', reasoningSupported: true, desc: 'Reasoning, coding, math, resume & docs (128K)' },
  { id: 'deep-research', label: 'Syllabus Deep Research', modelTag: 'sarvam-105b', reasoningSupported: true, desc: 'Structured research synthesis workflow' },
];

export const RESPONSE_LANGUAGES: { id: ResponseLanguage; label: string }[] = [
  { id: 'auto', label: 'Auto / Mixed' },
  { id: 'English', label: 'English' },
  { id: 'Telugu', label: 'తెలుగు (Telugu)' },
  { id: 'Hindi', label: 'हिन्दी (Hindi)' },
  { id: 'Tamil', label: 'தமிழ் (Tamil)' },
  { id: 'Kannada', label: 'ಕನ್ನಡ (Kannada)' },
  { id: 'Malayalam', label: 'മലയാളം (Malayalam)' },
  { id: 'Bengali', label: 'বাংলা (Bengali)' },
  { id: 'Marathi', label: 'मराठी (Marathi)' },
  { id: 'Gujarati', label: 'ગુજરાતી (Gujarati)' },
  { id: 'Punjabi', label: 'ਪੰਜਾਬੀ (Punjabi)' },
  { id: 'Odia', label: 'ଓଡ଼ିଆ (Odia)' },
];

export const AI_STORAGE_KEYS = {
  chats: 'syllabus-ai-workspace-v2',
  memory: 'syllabus-ai-memory-v1',
  saved: 'syllabus-ai-saved-v1',
  artifacts: 'syllabus-ai-artifacts-v1',
  sidebar: 'syllabus-ai-sidebar-v1',
  language: 'syllabus-ai-language-v1',
};
