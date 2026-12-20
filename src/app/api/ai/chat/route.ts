import { routeSarvamModel } from '@/features/syllabus-ai/providers/model-router';
import {
  isSarvamConfigured,
  requestSarvamStream,
  SARVAM_CONFIG,
  SYLLABUS_SARVAM_SYSTEM_PROMPT,
  toVisibleTextStream,
} from '@/features/syllabus-ai/providers/sarvam';
import type { ModelCategory } from '@/features/syllabus-ai/types';
import { createRateLimiter } from '@/lib/server/ai';
import { fail, json, readJson, requireSession } from '@/lib/server/http';
import { PLATFORM_OVERVIEW, relevant } from '@/lib/server/platformBrain';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 120;

const AGENT_PROMPTS: Record<string, string> = {
  syllabus: 'Focus as a balanced general assistant across education, coding, and placements.',
  general: 'Focus as a balanced general assistant across education, coding, and placements.',
  study: 'Focus as Study AI: explain step by step with concrete examples, concise revision notes, and one short check-for-understanding question.',
  tutor: 'Focus as Study AI: explain step by step with concrete examples, concise revision notes, and one short check-for-understanding question.',
  career: 'Focus as Career AI: build practical roadmaps grounded in real student skills and link /skill-gap-analyzer, /courses, /career-id, and /hiring-simulator.',
  coding: 'Focus as Coding AI: provide clean runnable code in fenced blocks with language tags, explain the key idea, and state time/space complexity.',
  code: 'Focus as Coding AI: provide clean runnable code in fenced blocks with language tags, explain the key idea, and state time/space complexity.',
  research: 'Focus as Research AI: structure answers into Executive Summary, Key Findings, Trade-offs/Caveats, and Next Steps. Never fabricate citations or URLs.',
  resume: 'Focus as Resume AI: rewrite weak bullets using measurable impact without inventing experience, state ATS scores are compatibility estimates, and link /ats-checker and /ai-resume-builder.',
  interview: 'Focus as Interview AI: ask ONE question at a time, wait for the answer, then provide rubric-style feedback across relevance, depth, structure, and specifics.',
  internships: 'Focus as Internship AI: discuss only real opportunities returned by Syllabus tools and link /internships and /career-id.',
  hackathons: 'Focus as Hackathon AI: suggest practical MVP scopes, stacks, and demo outlines; link /events and /daily-challenge.',
  jobs: 'Focus as Job AI: break down JD requirements into must-have vs nice-to-have skills and guide students to /dashboard/student/jobs and /hiring-simulator.',
  planner: 'Focus as a placement study planner: build realistic week-by-week time-boxed plans with checkpoints.',
};

const limited = createRateLimiter(30);

type Msg = { role: 'user' | 'assistant'; content: string; images?: string[] };

export async function GET() {
  const configured = isSarvamConfigured();
  return json({
    ok: configured,
    provider: 'sarvam',
    model: SARVAM_CONFIG.advancedModel,
    models: [SARVAM_CONFIG.chatModel, SARVAM_CONFIG.advancedModel],
    webSearchConfigured: SARVAM_CONFIG.webSearchEnabled,
    voiceEnabled: SARVAM_CONFIG.voiceEnabled,
    reason: configured ? undefined : 'Add SARVAM_API_KEY in .env.local to activate Sarvam-105B.',
  });
}

export async function POST(request: Request) {
  if (!(await requireSession())) {
    return fail('Sign in to use Syllabus AI.', 401);
  }
  if (limited(request)) {
    return fail('Too many messages. Please wait a minute.', 429);
  }
  if (!isSarvamConfigured()) {
    return fail('Sarvam AI is not configured yet. Add SARVAM_API_KEY to .env.local to enable live Sarvam-105B responses.', 503);
  }

  const b = await readJson<{
    messages?: Msg[];
    mode?: string;
    selectedModel?: ModelCategory;
    language?: string;
    context?: string;
    deepResearch?: boolean;
    isVoice?: boolean;
  }>(request);

  const messages = (b?.messages ?? [])
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-24)
    .map((m) => ({
      role: m.role,
      content: m.content.slice(0, 30000),
      hasDocs: m.content.includes('--- FILE:'),
    }));

  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return fail('Send a valid message.', 400);
  }

  const last = messages[messages.length - 1];
  const agentId = b?.mode ?? 'syllabus';
  const selectedMode: ModelCategory =
    b?.selectedModel === 'chat' || b?.selectedModel === 'advanced' || b?.selectedModel === 'deep-research'
      ? b.selectedModel
      : 'auto';

  const route = routeSarvamModel({
    selectedMode,
    agentId,
    prompt: last.content,
    hasDocuments: messages.some((m) => m.hasDocs),
    deepResearch: Boolean(b?.deepResearch),
    isVoice: Boolean(b?.isVoice),
  });

  const pages = relevant(last.content);
  const langRule =
    b?.language && b.language !== 'auto'
      ? `Preferred response language: ${b.language}. Keep technical terms in English when clearer.`
      : 'Match the user’s language automatically (English, Indian languages, romanised input, or mixed Telugu-English/Hindi-English).';

  const researchRule =
    selectedMode === 'deep-research' || b?.deepResearch
      ? 'Deep Research workflow: structure your answer with Executive Summary, Key Findings, Trade-offs/Caveats, and Actionable Next Steps. If live web search results are not included, explicitly state that live web search is not attached and never fabricate URLs or citations.'
      : '';

  const systemPrompt = [
    SYLLABUS_SARVAM_SYSTEM_PROMPT,
    AGENT_PROMPTS[agentId] ?? AGENT_PROMPTS.syllabus,
    langRule,
    researchRule,
    PLATFORM_OVERVIEW,
    pages.length
      ? `Relevant Syllabus pages:\n${pages.map((p) => `- ${p.title} (${p.path}): ${p.text}`).join('\n')}`
      : '',
    typeof b?.context === 'string' && b.context.trim()
      ? `Authorized student profile context (use silently to personalize advice):\n${b.context.slice(0, 3500)}`
      : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  try {
    const upstream = await requestSarvamStream({
      model: route.model,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
      temperature: route.model === SARVAM_CONFIG.chatModel ? 0.6 : 0.45,
      signal: AbortSignal.timeout(110_000),
    });

    if (!upstream.ok || !upstream.body) {
      return fail(`Sarvam AI returned HTTP ${upstream.status}. Verify SARVAM_API_KEY and model availability.`, 502);
    }

    const visibleStream = toVisibleTextStream(upstream.body);
    return new Response(visibleStream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Syllabus-Provider': 'sarvam',
        'X-Syllabus-Model': route.model,
        'X-Syllabus-Model-Label': route.displayName,
      },
    });
  } catch {
    return fail('Could not reach Sarvam AI right now. Check network access and SARVAM_API_KEY.', 502);
  }
}
