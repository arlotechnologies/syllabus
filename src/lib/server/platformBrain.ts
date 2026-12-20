/**
 * Syllabus AI's knowledge of the platform: what each page does and where it lives. The most relevant entries
 * for a question are added to the model's instructions, so answers point to real pages instead of guessing.
 */
type Topic = { title: string; path: string; words: string[]; text: string };
const S = '/dashboard/student';
export const PLATFORM: Topic[] = [
  { title: 'Resume builder', path: `${S}/resume-builder`, words: ['resume', 'cv', 'builder', 'template', 'pdf', 'bullet'], text: 'Build a resume with a live A4 preview beside the form. Three templates (Modern, Classic, Compact), accent colours, print to PDF and plain-text download. It saves automatically.' },
  { title: 'ATS score', path: `${S}/ats-score`, words: ['ats', 'score', 'keyword', 'job description', 'jd', 'resume', 'shortlist'], text: 'Scores the saved resume on 15 checks plus keyword match against a pasted job description. Shows missing keywords and can add missing skills to the resume.' },
  { title: 'Skill gap', path: `${S}/skill-gap`, words: ['skill', 'gap', 'role', 'benchmark', 'plan', 'roadmap', 'weak'], text: 'Compares the student profile and resume with benchmarks for six roles, ranks the biggest gaps and builds a paced study plan with a sprint.' },
  { title: 'Courses hub', path: `${S}/courses`, words: ['course', 'learn', 'youtube', 'playlist', 'nptel', 'swayam', 'coursera', 'hindi', 'telugu', 'tamil', 'language'], text: 'Course catalogue, YouTube playlists by topic and spoken language (English, Hindi, Telugu, Tamil) from 22 creators, and institutional courses (NPTEL, SWAYAM, MIT OCW, CS50, Coursera, edX and more). Cards or list view.' },
  { title: 'Online compiler', path: '/compiler', words: ['compiler', 'code', 'run', 'python', 'java', 'c++', 'javascript', 'output', 'test case', 'debug'], text: 'Run code in 36 languages with stdin, a multi-tab console, test cases, shareable links, DSA starters and an error explainer. Python and JavaScript run in the browser. Also at /dashboard/student/compiler.' },
  { title: 'Mock tests', path: `${S}/mock-test`, words: ['mock', 'test', 'quiz', 'mcq', 'google', 'amazon', 'microsoft', 'company', 'recent'], text: 'Role tests, company-style sets (original practice questions, not real company questions) and a Recently added tab for new admin questions. Every answer has an explanation and best scores are kept.' },
  { title: 'Mock interview', path: `${S}/mock-interview`, words: ['interview', 'mock', 'voice', 'hr', 'behavioural', 'answer', 'feedback'], text: 'Role-based, resume-based and HR interviews with a timer, voice answers and scoring on five dimensions, plus an AI coach and a final report.' },
  { title: 'Interview prep', path: `${S}/interview-prep`, words: ['interview', 'prep', 'question', 'dbms', 'os', 'network', 'subject', 'bank'], text: 'Most-asked questions by subject with model answers, saved and solved tracking. Includes questions added by the admin.' },
  { title: 'Leaderboard', path: `${S}/leaderboard`, words: ['leaderboard', 'rank', 'xp', 'points', 'weekly'], text: 'Weekly, monthly and all-time ranking built from XP earned in tests, courses, skill-gap tasks and daily challenges.' },
  { title: 'Daily challenge', path: `${S}/daily-challenge`, words: ['daily', 'challenge', 'streak', 'problem'], text: 'One coding challenge a day with a streak.' },
  { title: 'Events', path: `${S}/events`, words: ['event', 'hackathon', 'workshop', 'webinar', 'rsvp', 'calendar'], text: 'Upcoming, My RSVPs and Past tabs with filters, countdowns and add to calendar (.ics or Google Calendar). Staff can create events.' },
  { title: 'Jobs and applications', path: `${S}/jobs`, words: ['job', 'apply', 'application', 'internship', 'listing', 'status'], text: 'Browse jobs and internships, apply, and track each application at /dashboard/student/applications.' },
  { title: 'Hiring simulator', path: `${S}/hiring-simulator`, words: ['hiring', 'simulator', 'simulation', 'round'], text: 'Practise a full hiring loop for a chosen role.' },
  { title: 'Roadmaps and career hub', path: `${S}/roadmaps`, words: ['roadmap', 'career', 'path', 'hub'], text: 'Career roadmaps and the career hub overview.' },
  { title: 'Admin question bank', path: '/dashboard/admin/question-bank', words: ['admin', 'question', 'bank', 'add', 'import'], text: 'Admins add, edit, import and export mock-test, interview and Q&A questions. Changes reach students live.' },
];

const STOP = new Set(['the', 'a', 'an', 'is', 'to', 'of', 'in', 'and', 'for', 'on', 'my', 'me', 'how', 'do', 'i', 'can', 'what', 'with', 'it', 'this', 'that', 'you']);
const tokens = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#\s]/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w));

/** The best-matching platform pages for a question. */
export function relevant(question: string, limit = 3): Topic[] {
  const q = tokens(question); const lower = question.toLowerCase();
  return PLATFORM.map((t) => ({ t, s: t.words.reduce((a, w) => a + (lower.includes(w) ? 2 : 0), 0) + q.filter((w) => tokens(t.title).includes(w)).length * 3 }))
    .filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.t);
}

export const PLATFORM_OVERVIEW = `You are built into Syllabus, a career and placement platform for students, recruiters, placement officers, HR and admins. Student tools: resume builder, ATS score, skill gap, courses hub, online compiler, mock tests, mock interview, interview prep, leaderboard, daily challenge, events, jobs and applications. When a platform feature fits the question, name it and give its path as a Markdown link, for example [Resume builder](/dashboard/student/resume-builder). Never invent pages or features that are not listed to you.`;
