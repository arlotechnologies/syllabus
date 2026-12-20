import type { ModelCategory } from '../types';

export const SARVAM_MODELS = {
  advanced: 'sarvam-105b',
  chat: 'sarvam-105b-conversations',
} as const;

export type SarvamModelId = (typeof SARVAM_MODELS)[keyof typeof SARVAM_MODELS];

const ADVANCED_AGENTS = new Set(['coding', 'career', 'research', 'resume', 'study']);

const ADVANCED_SIGNAL_RE =
  /\b(code|python|java|c\+\+|javascript|typescript|sql|verilog|fpga|algorithm|dsa|debug|complexity|matrix|integral|proof|theorem|equation|resume|ats|roadmap|architecture|system design|compare|research|analyze|analyse|document|pdf)\b/i;

export interface RouteDecision {
  model: SarvamModelId;
  displayName: string;
  reasoningSupported: boolean;
  reason: string;
}

/**
 * Deterministic router selecting between `sarvam-105b` (reasoning/coding/research)
 * and `sarvam-105b-conversations` (everyday multilingual chat & voice).
 */
export function routeSarvamModel(opts: {
  selectedMode: ModelCategory;
  agentId: string;
  prompt: string;
  hasDocuments?: boolean;
  deepResearch?: boolean;
  isVoice?: boolean;
}): RouteDecision {
  if (opts.selectedMode === 'chat') {
    return {
      model: SARVAM_MODELS.chat,
      displayName: 'Syllabus Chat',
      reasoningSupported: false,
      reason: 'User selected fast conversational mode',
    };
  }

  if (opts.selectedMode === 'advanced' || opts.selectedMode === 'deep-research' || opts.deepResearch) {
    return {
      model: SARVAM_MODELS.advanced,
      displayName: opts.deepResearch || opts.selectedMode === 'deep-research' ? 'Syllabus Deep Research' : 'Syllabus Advanced',
      reasoningSupported: true,
      reason: 'User selected advanced reasoning / research workflow',
    };
  }

  // Auto routing
  if (opts.isVoice) {
    return {
      model: SARVAM_MODELS.chat,
      displayName: 'Syllabus Chat',
      reasoningSupported: false,
      reason: 'Voice interaction routed to low-latency conversational model',
    };
  }

  if (opts.hasDocuments || ADVANCED_AGENTS.has(opts.agentId) || ADVANCED_SIGNAL_RE.test(opts.prompt)) {
    return {
      model: SARVAM_MODELS.advanced,
      displayName: 'Syllabus Advanced',
      reasoningSupported: true,
      reason: 'Complex/technical request routed to Sarvam-105B',
    };
  }

  return {
    model: SARVAM_MODELS.chat,
    displayName: 'Syllabus Chat',
    reasoningSupported: false,
    reason: 'General conversational request routed to Sarvam-105B-Conversations',
  };
}
