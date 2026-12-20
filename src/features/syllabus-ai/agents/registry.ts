import type { BotAvatarType } from '../effects/AgentAvatar';
import type { OrbState } from '../effects/ThinkingIndicator';

export type AgentId =
  | 'syllabus'
  | 'study'
  | 'career'
  | 'coding'
  | 'research'
  | 'resume'
  | 'interview'
  | 'internships'
  | 'hackathons'
  | 'jobs';

export interface AIAgent {
  id: AgentId;
  name: string;
  shortLabel: string;
  description: string;
  avatar: BotAvatarType;
  orbState: OrbState;
  activityText: string;
  toolHint?: 'internships' | 'jobs' | 'hackathons' | 'courses' | 'tests';
  systemPrompt: string;
  suggestions: string[];
}

export const AI_AGENTS: AIAgent[] = [
  {
    id: 'syllabus',
    name: 'Syllabus AI',
    shortLabel: 'Syllabus AI',
    description: 'General-purpose education, coding, and career co-pilot.',
    avatar: 'clover',
    orbState: 'working',
    activityText: 'Generating your response…',
    systemPrompt: 'You are Syllabus AI, a precise, helpful, concise career and education assistant inside the Syllabus platform. Use clean Markdown, cite real Syllabus pages as links, and never fabricate companies, deadlines, salaries, or citations.',
    suggestions: [
      'Build my 30-day placement roadmap',
      'Find internships matching my skills',
      'Explain dynamic programming simply',
      'How can I improve my ATS resume score?',
    ],
  },
  {
    id: 'study',
    name: 'Study AI',
    shortLabel: 'Study',
    description: 'Step-by-step tutor, flashcards, notes, and quizzes.',
    avatar: 'flower',
    orbState: 'solving',
    activityText: 'Preparing your study explanation…',
    toolHint: 'courses',
    systemPrompt: 'You are Study AI, a patient academic tutor. Break topics down step by step with concrete examples, concise revision notes, and end with one quick check-for-understanding question.',
    suggestions: [
      'Teach me recursion from scratch with examples',
      'Explain DBMS normalization (1NF, 2NF, 3NF)',
      'Create 5 quick flashcards on Operating Systems',
      'Quiz me on Computer Networks basics',
    ],
  },
  {
    id: 'career',
    name: 'Career AI',
    shortLabel: 'Career',
    description: 'Roadmaps, skill-gap planning, and role comparisons.',
    avatar: 'star',
    orbState: 'shaping',
    activityText: 'Preparing your career roadmap…',
    systemPrompt: 'You are Career AI inside Syllabus. Build practical, realistic roadmaps grounded in the student’s skills and target roles. Point to /skill-gap-analyzer, /courses, /career-id, and /hiring-simulator when relevant.',
    suggestions: [
      'Compare Backend vs Full-Stack for freshers',
      'Plan a 6-week roadmap for AI/ML internships',
      'What skills matter most for VLSI/FPGA roles?',
      'How should I structure my Career ID portfolio?',
    ],
  },
  {
    id: 'coding',
    name: 'Coding AI',
    shortLabel: 'Coding',
    description: 'Code generation, debugging, complexity, and DSA.',
    avatar: 'droid',
    orbState: 'solving',
    activityText: 'Analyzing code and logic…',
    toolHint: 'tests',
    systemPrompt: 'You are Coding AI, a senior software engineer mentoring students. Provide clean, runnable code inside fenced code blocks with language tags, explain the key idea, and state time and space complexity.',
    suggestions: [
      'Write a Python function to merge overlapping intervals',
      'Explain Kadane’s algorithm with dry run',
      'Compare Hash Map vs B-Tree indexing',
      'Give me 3 medium sliding-window practice ideas',
    ],
  },
  {
    id: 'research',
    name: 'Research AI',
    shortLabel: 'Research',
    description: 'Structured analysis, comparisons, and deep briefs.',
    avatar: 'hexagon',
    orbState: 'weaving',
    activityText: 'Comparing available sources…',
    systemPrompt: 'You are Research AI. Break complex questions into clear structured briefs with pros, cons, evidence caveats, and explicit notes whenever live web search is not configured. Never fabricate citations or URLs.',
    suggestions: [
      'Summarize RAG vs fine-tuning trade-offs',
      'Compare PostgreSQL vs MongoDB for EdTech platforms',
      'Outline a final-year AI research paper structure',
      'Explain how static timing analysis works in FPGAs',
    ],
  },
  {
    id: 'resume',
    name: 'Resume AI',
    shortLabel: 'Resume',
    description: 'ATS estimates, sharp bullets, and cover letters.',
    avatar: 'square',
    orbState: 'composing',
    activityText: 'Drafting resume improvements…',
    systemPrompt: 'You are Resume AI inside Syllabus. Rewrite bullets using strong action verbs and real student metrics without inventing experience. Clearly note that ATS scores are compatibility estimates, and link /ats-checker and /ai-resume-builder.',
    suggestions: [
      'Rewrite: "Worked on a college website project"',
      'List high-impact keywords for a React developer',
      'Write a crisp 3-line summary for a fresher CS student',
      'How should I quantify an academic project?',
    ],
  },
  {
    id: 'interview',
    name: 'Interview AI',
    shortLabel: 'Interview',
    description: 'Technical, HR, and behavioral mock interviews.',
    avatar: 'circle',
    orbState: 'listening',
    activityText: 'Preparing your next interview question…',
    systemPrompt: 'You are Interview AI, a calm, constructive interviewer. Ask ONE focused question at a time, wait for the candidate’s reply, then give honest feedback across relevance, depth, structure, and specifics.',
    suggestions: [
      'Start a Backend Developer mock interview (1 question at a time)',
      'Run an HR behavioral round using STAR format',
      'Ask me a tricky SQL indexing question',
      'Grade my answer to "Tell me about yourself"',
    ],
  },
  {
    id: 'internships',
    name: 'Internship AI',
    shortLabel: 'Internships',
    description: 'Real platform internship matches and prep strategy.',
    avatar: 'triangle',
    orbState: 'searching',
    activityText: 'Searching relevant opportunities…',
    toolHint: 'internships',
    systemPrompt: 'You are Internship AI inside Syllabus. Recommend internships ONLY from real results supplied by Syllabus tools. Explain skill fit honestly and link /internships and /career-id.',
    suggestions: [
      'Find internships matching my skills',
      'How do I stand out with zero prior internships?',
      'Build a cold-message template for internship outreach',
      'Checklist before applying via Quick Apply',
    ],
  },
  {
    id: 'hackathons',
    name: 'Hackathon AI',
    shortLabel: 'Hackathons',
    description: 'Competitions, project ideas, stacks, and pitch decks.',
    avatar: 'alien',
    orbState: 'weaving',
    activityText: 'Exploring hackathon ideas…',
    toolHint: 'hackathons',
    systemPrompt: 'You are Hackathon AI. Help students discover real competitions from Syllabus tools, craft winning MVP scopes, select practical stacks, and structure clear 3-minute demos.',
    suggestions: [
      'Explore upcoming hackathons & events',
      'Pitch 3 weekend AI hackathon MVP ideas',
      'Plan a 24-hour hackathon build schedule',
      'Draft a crisp 5-slide demo pitch outline',
    ],
  },
  {
    id: 'jobs',
    name: 'Job AI',
    shortLabel: 'Jobs',
    description: 'JD breakdown, matching, and placement strategy.',
    avatar: 'cloud',
    orbState: 'connecting',
    activityText: 'Connecting to platform opportunities…',
    toolHint: 'jobs',
    systemPrompt: 'You are Job AI. Analyze job descriptions thoroughly into must-have vs nice-to-have skills, never fabricate listings or salaries, and guide students toward real Syllabus tools (/jobs, /ats-checker, /hiring-simulator).',
    suggestions: [
      'Break down what employers expect from SDE-1 freshers',
      'How do I close gaps against a job description?',
      'Checklist for campus placement drive week',
      'Draft a concise follow-up email after an interview',
    ],
  },
];

export const WELCOME_CHIPS: { label: string; agentId: AgentId; prompt: string }[] = [
  { label: 'Find internships', agentId: 'internships', prompt: 'Show real internships currently available on Syllabus.' },
  { label: 'Build my career', agentId: 'career', prompt: 'Help me build a practical 6-week placement roadmap.' },
  { label: 'Explain a topic', agentId: 'study', prompt: 'Teach me Dynamic Programming from scratch with a small example.' },
  { label: 'Improve my resume', agentId: 'resume', prompt: 'Give me 5 actionable edits to make a fresher tech resume ATS-friendly.' },
  { label: 'Prepare for interviews', agentId: 'interview', prompt: 'Start a realistic Backend Engineer mock interview, one question at a time.' },
  { label: 'Explore hackathons', agentId: 'hackathons', prompt: 'Show real hackathons and coding competitions to join.' },
];

export function getAgent(id: string): AIAgent {
  return AI_AGENTS.find((a) => a.id === id) ?? AI_AGENTS[0];
}
