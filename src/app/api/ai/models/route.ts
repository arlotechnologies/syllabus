import { isSarvamConfigured, SARVAM_CONFIG } from '@/features/syllabus-ai/providers/sarvam';
import { json } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  const configured = isSarvamConfigured();
  return json({
    ok: true,
    provider: 'sarvam',
    configured,
    webSearchEnabled: SARVAM_CONFIG.webSearchEnabled,
    voiceEnabled: SARVAM_CONFIG.voiceEnabled,
    models: [
      {
        id: 'auto',
        label: 'Syllabus Auto',
        underlyingModel: `${SARVAM_CONFIG.chatModel} / ${SARVAM_CONFIG.advancedModel}`,
        contextWindow: '32K–128K',
        reasoningSupported: true,
        description: 'Automatically routes everyday chat vs coding, math, resume & research.',
      },
      {
        id: 'chat',
        label: 'Syllabus Chat',
        underlyingModel: SARVAM_CONFIG.chatModel,
        contextWindow: '32K',
        reasoningSupported: false,
        description: 'Everyday chat, multilingual replies, quick explanations & voice.',
      },
      {
        id: 'advanced',
        label: 'Syllabus Advanced',
        underlyingModel: SARVAM_CONFIG.advancedModel,
        contextWindow: '128K',
        reasoningSupported: true,
        description: 'Reasoning, coding, mathematics, documents & career planning.',
      },
      {
        id: 'deep-research',
        label: 'Syllabus Deep Research',
        underlyingModel: SARVAM_CONFIG.advancedModel,
        contextWindow: '128K',
        reasoningSupported: true,
        description: 'Structured synthesis workflow (live web search requires search key).',
      },
    ],
  });
}
