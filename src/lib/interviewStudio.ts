/**
 * Syllabus Interview Studio — Modes, AI Interviewer Personalities & Reviewed Question Bank.
 * All interviewer personas are clearly labeled as AI-generated practice interviewers.
 */

export type InterviewModeId = 'technical' | 'hr' | 'behavioral' | 'coding' | 'system_design' | 'campus';

export type InterviewerPersona = {
  id: string;
  name: string;
  specialty: string;
  style: string;
  badge: string;
};

export type PracticeQuestion = {
  id: string;
  mode: InterviewModeId;
  role: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  question: string;
  keywords: string[];
  followUp: string;
  sampleHint: string;
};

export const INTERVIEW_MODES: { id: InterviewModeId; label: string; desc: string; mins: number }[] = [
  { id: 'technical', label: 'Technical Interview', desc: 'Domain-specific core CS & engineering concepts.', mins: 20 },
  { id: 'hr', label: 'HR Round', desc: 'Communication, motivation, and role alignment.', mins: 15 },
  { id: 'behavioral', label: 'Behavioral (STAR)', desc: 'Situation, Task, Action, and Result scenarios.', mins: 20 },
  { id: 'coding', label: 'Coding Interview', desc: 'Algorithm reasoning and complexity discussion.', mins: 30 },
  { id: 'system_design', label: 'System Design', desc: 'Scalability, caching, and architecture trade-offs.', mins: 35 },
  { id: 'campus', label: 'Campus Placement', desc: 'Fresher-focused mixed technical & HR round.', mins: 25 },
];

export const AI_INTERVIEWERS: InterviewerPersona[] = [
  { id: 'alex', name: 'Alex', specialty: 'Software Engineering', style: 'Structured & thorough', badge: 'AI Interviewer' },
  { id: 'maya', name: 'Maya', specialty: 'HR & Behavioral', style: 'Supportive & clear', badge: 'AI Interviewer' },
  { id: 'arjun', name: 'Arjun', specialty: 'Campus Placements', style: 'Encouraging fresher coach', badge: 'AI Interviewer' },
  { id: 'sophia', name: 'Sophia', specialty: 'System Design', style: 'Trade-off focused', badge: 'AI Interviewer' },
  { id: 'vikram', name: 'Vikram', specialty: 'ECE, Embedded & VLSI', style: 'Hardware & timing rigor', badge: 'AI Interviewer' },
  { id: 'ethan', name: 'Ethan', specialty: 'Data Science & AI', style: 'Metrics & modeling focus', badge: 'AI Interviewer' },
];

export const QUESTION_BANK: PracticeQuestion[] = [
  {
    id: 'q-rest', mode: 'technical', role: 'Backend Developer', difficulty: 'Intermediate',
    question: 'Explain the difference between REST APIs and GraphQL, and when you would choose one over the other.',
    keywords: ['rest', 'graphql', 'endpoint', 'over-fetching', 'schema', 'caching', 'http'],
    followUp: 'How would you handle rate limiting and authentication on a public REST API?',
    sampleHint: 'Compare resource-based HTTP endpoints with flexible schema queries, HTTP caching, and over/under-fetching.',
  },
  {
    id: 'q-sql-nosql', mode: 'technical', role: 'Full-Stack Developer', difficulty: 'Beginner',
    question: 'What is the difference between SQL and NoSQL databases? Give a practical example of each.',
    keywords: ['table', 'schema', 'acid', 'transaction', 'document', 'scale', 'relation'],
    followUp: 'What happens to data consistency if you choose a distributed NoSQL database?',
    sampleHint: 'Cover structured tables + ACID transactions vs document/key-value/graph models and scaling trade-offs.',
  },
  {
    id: 'q-jwt', mode: 'technical', role: 'Software Engineer', difficulty: 'Intermediate',
    question: 'How does JWT authentication work, and how would you protect against a compromised access token?',
    keywords: ['token', 'signature', 'expiration', 'refresh', 'httponly', 'revoke', 'secret'],
    followUp: 'Where should you store session tokens in the browser to reduce XSS risk?',
    sampleHint: 'Explain header/payload/signature, short-lived access tokens, HttpOnly cookies, and rotation/revocation.',
  },
  {
    id: 'q-fpga-fsm', mode: 'technical', role: 'Embedded / FPGA Engineer', difficulty: 'Intermediate',
    question: 'What is the difference between a Moore and a Mealy finite state machine in digital design?',
    keywords: ['state', 'output', 'input', 'clock', 'timing', 'glitch', 'register'],
    followUp: 'How do you prevent metastability when passing a signal between two clock domains?',
    sampleHint: 'Moore outputs depend only on current state; Mealy depends on both state and current input.',
  },
  {
    id: 'q-hr-intro', mode: 'hr', role: 'Campus Placement', difficulty: 'Beginner',
    question: 'Tell me about yourself and why you are interested in this role.',
    keywords: ['project', 'skill', 'learn', 'role', 'team', 'goal', 'experience'],
    followUp: 'Which project taught you the most, and what would you build differently today?',
    sampleHint: 'Use a crisp 60–90 second structure: background, 1–2 relevant projects, and why this role fits.',
  },
  {
    id: 'q-beh-conflict', mode: 'behavioral', role: 'All Roles', difficulty: 'Intermediate',
    question: 'Describe a time you had a technical disagreement with a teammate and how you resolved it.',
    keywords: ['situation', 'task', 'action', 'result', 'listen', 'data', 'compromise'],
    followUp: 'What did you learn from that disagreement about communicating engineering trade-offs?',
    sampleHint: 'Use the STAR structure and emphasize objective data/testing rather than personal preference.',
  },
  {
    id: 'q-sys-rate', mode: 'system_design', role: 'Backend Developer', difficulty: 'Advanced',
    question: 'How would you design a rate limiter for a public API serving multiple server instances?',
    keywords: ['redis', 'token bucket', 'sliding window', 'distributed', '429', 'latency', 'atomic'],
    followUp: 'What should happen if the shared Redis cluster becomes temporarily unreachable?',
    sampleHint: 'Discuss centralized counters (Redis), algorithm choice (sliding window/token bucket), and fail-open vs fail-closed.',
  },
  {
    id: 'q-code-two', mode: 'coding', role: 'Software Engineer', difficulty: 'Beginner',
    question: 'How would you solve Two Sum in better than O(n^2) time? Explain your data structure and complexity.',
    keywords: ['hash', 'map', 'dictionary', 'complement', 'time', 'space', 'o(n)'],
    followUp: 'How would your solution change if the input array were already sorted?',
    sampleHint: 'Use a hash map storing seen values to indices for O(n) time and O(n) space.',
  },
  {
    id: 'q-campus-bug', mode: 'campus', role: 'Fresher', difficulty: 'Beginner',
    question: 'Walk me through a tricky bug you encountered in a college or personal project and how you fixed it.',
    keywords: ['reproduce', 'root cause', 'debug', 'log', 'test', 'fix', 'verified'],
    followUp: 'How did you verify that your fix did not introduce a regression?',
    sampleHint: 'Show a systematic approach: reproduce -> isolate -> inspect logs -> fix -> add test.',
  },
];
