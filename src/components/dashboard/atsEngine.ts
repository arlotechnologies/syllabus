/** Resume model and the ATS scoring engine shared by the Resume Builder and the ATS Score page. */
export type Experience = { id: string; role: string; company: string; period: string; bullets: string };
export type Project = { id: string; name: string; tech: string; bullets: string };
export type Education = { id: string; school: string; degree: string; period: string; score: string };
export type TemplateId = 'modern' | 'classic' | 'compact' | 'split' | 'bold';
export type Resume = {
  name: string; headline: string; email: string; phone: string; location: string; links: string;
  summary: string; experience: Experience[]; projects: Project[]; education: Education[];
  skills: string; template: TemplateId; accent: string;
  /** One per line. Optional so resumes saved before these sections existed still load. */
  certifications?: string; achievements?: string; languages?: string;
  /** Sections the student adds themselves, plus the order and visibility of every section. */
  custom?: CustomSection[]; order?: string[]; hidden?: string[];
  /** Page format and typography preferences. */
  paper?: 'a4' | 'letter'; font?: string; lineHeight?: 'tight' | 'normal' | 'relaxed'; margin?: 'compact' | 'normal' | 'wide';
};
export type CustomSection = { id: string; title: string; items: string };

export const RESUME_KEY = 'syllabus-resume';
export const newId = () => Math.random().toString(36).slice(2, 9);

export const EMPTY_RESUME: Resume = {
  name: '', headline: '', email: '', phone: '', location: '', links: '', summary: '',
  experience: [{ id: 'e1', role: '', company: '', period: '', bullets: '' }],
  projects: [{ id: 'p1', name: '', tech: '', bullets: '' }],
  education: [{ id: 'd1', school: '', degree: '', period: '', score: '' }],
  skills: '', template: 'modern', accent: '#864ffe',
};

export const SAMPLE_RESUME: Resume = {
  name: 'Arjun Mehta', headline: 'Full Stack Developer', email: 'arjun.mehta@example.com', phone: '+91 98765 43210',
  location: 'Hyderabad, India', links: 'linkedin.com/in/arjunmehta · github.com/arjunmehta',
  summary: 'Final-year computer science student who builds reliable web products end to end. Shipped three production projects with React, Node.js and PostgreSQL, and cut page load times by 40 percent on a campus portal used by 2,000 students.',
  experience: [{ id: 'e1', role: 'Software Engineering Intern', company: 'TechVision Labs', period: 'May 2026 - Jul 2026', bullets:
    'Built a real-time notification service with WebSockets and Redis, reducing message latency by 42%\nDesigned REST APIs in Node.js serving 15,000 daily requests with 99.9% uptime\nOptimised PostgreSQL queries with indexing, speeding up search by 3x' }],
  projects: [{ id: 'p1', name: 'Campus Placement Tracker', tech: 'React, Node.js, PostgreSQL', bullets:
    'Developed a placement tracker used by 800 students to manage applications\nImplemented role-based access and live sync across devices' }],
  education: [{ id: 'd1', school: 'JNTU Hyderabad', degree: 'B.Tech, Computer Science', period: '2022 - 2026', score: 'CGPA 8.4' }],
  skills: 'JavaScript, TypeScript, React, Node.js, PostgreSQL, REST APIs, Git, Docker, Data Structures, System Design',
  template: 'modern', accent: '#864ffe',
};

/** Plain-language fixes for a single bullet. Empty when the bullet is fine. */
export function bulletTips(b: string): string[] {
  const t: string[] = [];
  const first = b.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '') ?? '';
  if (WEAK.test(b)) { t.push('Replace the filler phrase with a verb such as Built or Led'); }
  else if (!VERBS.has(first)) { t.push('Start with an action verb'); }
  if (!/\d/.test(b)) { t.push('Add a number: %, users, time or money'); }
  if (b.split(/\s+/).length > 32) { t.push('Shorten to one line'); }
  return t;
}
export const lines = (s: string) => s.split('\n').map((l) => l.replace(/^[\s•\-*]+/, '').trim()).filter(Boolean);
export const skillList = (s: string) => [...new Set(s.split(/[,\n;|]/).map((x) => x.trim()).filter(Boolean))];

export function resumeText(r: Resume) {
  return [r.name, r.headline, r.summary, r.skills,
    ...r.experience.flatMap((e) => [e.role, e.company, e.bullets]),
    ...r.projects.flatMap((p) => [p.name, p.tech, p.bullets]),
    ...r.education.flatMap((d) => [d.school, d.degree])].join('\n');
}

const STOP = new Set(('a an the and or but of in on at to for with by from as is are was were be been being this that these those it its you your we our they their will can able ability strong good great work working experience years year team teams including etc must should have has had not more such than also into over under about across within who what which when where while using use used via per new role job position candidate looking join company responsibilities requirements qualifications preferred required plus knowledge understanding skills').split(' '));
const TECH = ['javascript', 'typescript', 'react', 'node.js', 'nodejs', 'next.js', 'python', 'java', 'spring', 'sql', 'postgresql', 'mysql', 'mongodb', 'redis', 'kafka', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'git', 'ci/cd', 'rest', 'graphql', 'html', 'css', 'tailwind', 'c++', 'golang', 'go', 'machine learning', 'data structures', 'algorithms', 'system design', 'microservices', 'agile', 'linux', 'testing', 'jest', 'api', 'apis', 'devops', 'tensorflow', 'pandas', 'excel', 'tableau', 'figma'];

/** Keywords worth matching: known technologies found in the text, plus repeated meaningful words. */
export function extractKeywords(jd: string, limit = 24): string[] {
  const text = jd.toLowerCase();
  const found = TECH.filter((t) => new RegExp(`(^|[^a-z0-9+#.])${t.replace(/[.+/]/g, '\\$&')}($|[^a-z0-9+#])`).test(text));
  const counts = new Map<string, number>();
  for (const w of text.match(/[a-z][a-z0-9+#.]{2,}/g) ?? []) {
    const word = w.replace(/\.+$/, '');
    if (STOP.has(word) || word.length < 3) { continue; }
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  const frequent = [...counts].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).map(([w]) => w);
  return [...new Set([...found, ...frequent])].slice(0, limit);
}

const has = (hay: string, term: string) => new RegExp(`(^|[^a-z0-9+#])${term.toLowerCase().replace(/[.+/*?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9+#])`).test(hay.toLowerCase());

export function matchKeywords(r: Resume, jd: string) {
  const keywords = extractKeywords(jd);
  const text = resumeText(r);
  const matched = keywords.filter((k) => has(text, k));
  const missing = keywords.filter((k) => !has(text, k));
  return { keywords, matched, missing, pct: keywords.length ? Math.round((matched.length / keywords.length) * 100) : 0 };
}

const VERBS = new Set('built developed designed implemented led created engineered optimised optimized reduced increased improved launched delivered automated migrated architected deployed analysed analyzed managed organised organized wrote shipped scaled integrated refactored mentored established streamlined accelerated achieved drove owned configured tested resolved collaborated presented trained secured'.split(' '));
const WEAK = /\b(responsible for|worked on|helped with|duties included|assisted in|involved in)\b/i;

export type Check = { id: string; group: 'Contact' | 'Structure' | 'Content' | 'Keywords'; label: string; ok: boolean; detail: string; weight: number };
export type AtsResult = { score: number; checks: Check[]; keywords: ReturnType<typeof matchKeywords> | null; words: number; bullets: number };

export function scoreResume(r: Resume, jd = ''): AtsResult {
  const bullets = [...r.experience.flatMap((e) => lines(e.bullets)), ...r.projects.flatMap((p) => lines(p.bullets))];
  const words = resumeText(r).split(/\s+/).filter(Boolean).length;
  const summaryWords = r.summary.split(/\s+/).filter(Boolean).length;
  const skills = skillList(r.skills);
  const filledExp = r.experience.filter((e) => e.role.trim() && e.company.trim());
  const verbStart = bullets.filter((b) => VERBS.has(b.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '') ?? '')).length;
  const quantified = bullets.filter((b) => /\d/.test(b)).length;
  const long = bullets.filter((b) => b.split(/\s+/).length > 32).length;
  const weak = bullets.filter((b) => WEAK.test(b)).length;
  const kw = jd.trim() ? matchKeywords(r, jd) : null;

  const HINT_ONLY = new Set(['name', 'email', 'phone', 'links', 'experience', 'projects', 'education']);
  const c = (id: string, group: Check['group'], label: string, ok: boolean, detail: string, weight: number): Check =>
    ({ id, group, label, ok, detail: ok && HINT_ONLY.has(id) ? 'Looks good.' : detail, weight });
  const checks: Check[] = [
    c('name', 'Contact', 'Name and headline', Boolean(r.name.trim() && r.headline.trim()), 'Recruiters scan the top line first; add your name and target title.', 4),
    c('email', 'Contact', 'Valid email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email.trim()), 'Use a plain, professional email address.', 4),
    c('phone', 'Contact', 'Phone number', r.phone.replace(/\D/g, '').length >= 10, 'Include a phone number with at least 10 digits.', 3),
    c('links', 'Contact', 'LinkedIn or GitHub link', /linkedin|github|portfolio|\.dev|\.io|\.com/i.test(r.links), 'Add a profile link so recruiters can verify your work.', 3),
    c('summary', 'Structure', 'Summary of 25 to 70 words', summaryWords >= 25 && summaryWords <= 70, `Your summary is ${summaryWords} words.`, 6),
    c('experience', 'Structure', 'Experience entry with role and company', filledExp.length > 0, 'Add an internship, job or freelance role. Projects can stand in for freshers.', 7),
    c('projects', 'Structure', 'At least one project', r.projects.some((p) => p.name.trim() && lines(p.bullets).length > 0), 'Projects prove skills when work history is short.', 5),
    c('education', 'Structure', 'Education with degree and school', r.education.some((d) => d.school.trim() && d.degree.trim()), 'List your degree, college and years.', 5),
    c('skills', 'Structure', '8 or more skills', skills.length >= 8, `You list ${skills.length} skill${skills.length === 1 ? '' : 's'}; ATS filters match on these.`, 6),
    c('length', 'Structure', 'Length of 250 to 700 words', words >= 250 && words <= 700, `Your resume has ${words} words (one page is about 450).`, 4),
    c('verbs', 'Content', 'Bullets start with action verbs', bullets.length > 0 && verbStart / bullets.length >= 0.7, `${verbStart} of ${bullets.length} bullets open with a strong verb such as Built or Reduced.`, 8),
    c('numbers', 'Content', 'Bullets show numbers', bullets.length > 0 && quantified / bullets.length >= 0.5, `${quantified} of ${bullets.length} bullets include a metric (%, count, time, money).`, 9),
    c('short', 'Content', 'Bullets under 32 words', bullets.length > 0 && long === 0, long ? `${long} bullet${long === 1 ? ' is' : 's are'} too long to scan.` : 'Every bullet is easy to scan.', 4),
    c('weak', 'Content', 'No weak phrases', bullets.length > 0 && weak === 0, weak ? `${weak} bullet${weak === 1 ? '' : 's'} use phrases like "responsible for" or "worked on".` : 'No filler phrases found.', 3),
    c('count', 'Content', '4 or more bullets in total', bullets.length >= 4, `You have ${bullets.length} bullet${bullets.length === 1 ? '' : 's'}.`, 4),
  ];
  if (kw) {
    checks.push(c('keywords', 'Keywords', 'Job description keywords', kw.pct >= 60, `${kw.matched.length} of ${kw.keywords.length} keywords from the job description appear in your resume.`, 25));
  }
  const total = checks.reduce((n, x) => n + x.weight, 0);
  let earned = checks.reduce((n, x) => n + (x.ok ? x.weight : 0), 0);
  // Keywords award partial credit in proportion to the match rather than all or nothing.
  if (kw) { earned += Math.round(25 * (kw.pct / 100)) - (checks.find((x) => x.id === 'keywords')?.ok ? 25 : 0); }
  return { score: Math.max(0, Math.min(100, Math.round((earned / total) * 100))), checks, keywords: kw, words, bullets: bullets.length };
}

export const scoreTone = (s: number) => (s >= 80 ? '#3f8a00' : s >= 60 ? '#a18c00' : '#e8590c');
export const scoreLabel = (s: number) => (s >= 80 ? 'Ready to send' : s >= 60 ? 'Needs a few fixes' : 'Needs work');
