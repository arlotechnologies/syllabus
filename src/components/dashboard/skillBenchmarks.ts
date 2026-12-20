import { lines, resumeText, skillList, type Resume } from './atsEngine';

/** Role benchmarks for the Skill Gap page, and the engine that reads a student's profile against them. */
export type Tone = 'amber' | 'rose' | 'violet';
export type Benchmark = { id: string; skill: string; aliases: string[]; target: number; topics: string[]; tone: Tone };
export type RoleBenchmark = { id: string; label: string; match: RegExp; skills: Benchmark[] };

const b = (id: string, skill: string, aliases: string[], target: number, topics: string[], tone: Tone = 'amber'): Benchmark => ({ id, skill, aliases, target, topics, tone });

export const ROLE_BENCHMARKS: RoleBenchmark[] = [
  { id: 'backend', label: 'Backend Engineer', match: /back\s?end|server|api|java|spring|node/i, skills: [
    b('dsa', 'Data Structures & Algorithms', ['data structures', 'algorithms', 'dsa', 'leetcode'], 85, ['Trees and graphs', 'Dynamic programming', 'Sliding window'], 'violet'),
    b('sql', 'SQL & Database Design', ['sql', 'postgresql', 'mysql', 'database'], 85, ['Joins and indexes', 'Transactions and isolation', 'Schema design']),
    b('rest', 'REST API Design', ['rest', 'api', 'apis', 'node.js', 'express', 'spring'], 85, ['Resource modelling', 'Auth with JWT', 'Pagination and errors']),
    b('redis', 'Caching with Redis', ['redis', 'cache', 'caching', 'memcached'], 80, ['Eviction policies', 'Cache invalidation', 'Distributed locks']),
    b('kafka', 'Event Streaming (Kafka)', ['kafka', 'rabbitmq', 'queue', 'pub/sub'], 75, ['Consumer groups', 'Partition keys']),
    b('docker', 'Docker & Kubernetes', ['docker', 'kubernetes', 'k8s', 'container'], 75, ['Dockerfiles', 'Ingress', 'Helm charts'], 'rose'),
    b('sd', 'System Design', ['system design', 'microservices', 'scalab'], 85, ['Rate limiter', 'URL shortener', 'Load balancing'], 'violet'),
  ] },
  { id: 'frontend', label: 'Frontend Engineer', match: /front\s?end|react|ui|web developer|angular|vue/i, skills: [
    b('js', 'JavaScript & TypeScript', ['javascript', 'typescript', 'js', 'ts', 'es6'], 90, ['Closures and the event loop', 'Promises and async', 'TypeScript generics'], 'violet'),
    b('react', 'React & State Management', ['react', 'redux', 'next.js', 'vue', 'angular'], 90, ['Hooks in depth', 'State architecture', 'Rendering performance']),
    b('css', 'HTML, CSS & Responsive Design', ['html', 'css', 'tailwind', 'sass', 'responsive'], 85, ['Flexbox and grid', 'Accessibility basics', 'Design tokens']),
    b('perf', 'Web Performance', ['performance', 'lighthouse', 'web vitals', 'lazy'], 75, ['Core Web Vitals', 'Code splitting', 'Image strategy'], 'rose'),
    b('test', 'Testing', ['jest', 'testing', 'cypress', 'playwright', 'vitest'], 75, ['Unit tests', 'Component tests', 'End-to-end tests']),
    b('dsa', 'Data Structures & Algorithms', ['data structures', 'algorithms', 'dsa', 'leetcode'], 75, ['Arrays and strings', 'Trees and graphs'], 'violet'),
  ] },
  { id: 'fullstack', label: 'Full Stack Developer', match: /full\s?stack|mern|mean|software (engineer|developer)|sde/i, skills: [
    b('js', 'JavaScript & TypeScript', ['javascript', 'typescript', 'js', 'ts'], 85, ['Closures and the event loop', 'Async patterns', 'TypeScript generics'], 'violet'),
    b('react', 'React & Next.js', ['react', 'next.js', 'redux'], 85, ['Hooks in depth', 'Server rendering']),
    b('rest', 'REST API Design', ['rest', 'api', 'apis', 'node.js', 'express'], 85, ['Resource modelling', 'Auth with JWT', 'Pagination and errors']),
    b('sql', 'SQL & Database Design', ['sql', 'postgresql', 'mysql', 'mongodb', 'database'], 80, ['Joins and indexes', 'Schema design', 'Transactions']),
    b('git', 'Git & CI/CD', ['git', 'github', 'ci/cd', 'github actions'], 75, ['Branching strategy', 'Pipelines'], 'rose'),
    b('dsa', 'Data Structures & Algorithms', ['data structures', 'algorithms', 'dsa', 'leetcode'], 80, ['Trees and graphs', 'Dynamic programming'], 'violet'),
    b('sd', 'System Design', ['system design', 'microservices'], 75, ['Rate limiter', 'URL shortener'], 'violet'),
  ] },
  { id: 'data', label: 'Data Analyst', match: /data analy|analyst|bi\b|business intelligence|analytics/i, skills: [
    b('sql', 'SQL', ['sql', 'postgresql', 'mysql'], 90, ['Joins and subqueries', 'Window functions', 'Query optimisation']),
    b('excel', 'Excel & Spreadsheets', ['excel', 'spreadsheet', 'google sheets'], 80, ['Pivot tables', 'Lookup formulas']),
    b('python', 'Python & Pandas', ['python', 'pandas', 'numpy'], 85, ['DataFrames', 'Cleaning messy data', 'Plotting']),
    b('viz', 'Dashboards (Tableau / Power BI)', ['tableau', 'power bi', 'looker', 'dashboard'], 80, ['Chart choice', 'Interactive filters'], 'rose'),
    b('stats', 'Statistics', ['statistics', 'a/b test', 'hypothesis', 'regression'], 75, ['Distributions', 'Hypothesis testing', 'A/B tests'], 'violet'),
  ] },
  { id: 'ml', label: 'ML / AI Engineer', match: /machine learning|\bml\b|\bai\b|data scien|deep learning|nlp/i, skills: [
    b('python', 'Python', ['python'], 90, ['Idiomatic Python', 'Packaging and environments'], 'violet'),
    b('ml', 'Machine Learning Foundations', ['machine learning', 'scikit', 'regression', 'classification'], 85, ['Bias and variance', 'Model evaluation', 'Feature engineering']),
    b('dl', 'Deep Learning', ['deep learning', 'tensorflow', 'pytorch', 'neural', 'keras'], 80, ['Backpropagation', 'CNNs', 'Transformers'], 'rose'),
    b('math', 'Maths: Linear Algebra & Probability', ['linear algebra', 'probability', 'statistics', 'calculus'], 75, ['Matrices', 'Probability rules'], 'violet'),
    b('sql', 'SQL & Data Handling', ['sql', 'pandas', 'spark'], 75, ['Joins', 'Large datasets']),
    b('mlops', 'Deployment & MLOps', ['docker', 'mlops', 'fastapi', 'deployment'], 65, ['Serving a model', 'Monitoring drift'], 'rose'),
  ] },
  { id: 'devops', label: 'DevOps / Cloud Engineer', match: /devops|cloud|sre|infrastructure|platform/i, skills: [
    b('linux', 'Linux & Shell', ['linux', 'bash', 'shell'], 85, ['Permissions and processes', 'Shell scripting'], 'violet'),
    b('docker', 'Docker & Kubernetes', ['docker', 'kubernetes', 'k8s'], 85, ['Dockerfiles', 'Ingress', 'Helm charts'], 'rose'),
    b('cloud', 'AWS / Azure / GCP', ['aws', 'azure', 'gcp', 'cloud'], 85, ['Compute and networking', 'IAM', 'Managed databases']),
    b('cicd', 'CI/CD', ['ci/cd', 'jenkins', 'github actions', 'gitlab'], 80, ['Pipeline design', 'Release strategies']),
    b('iac', 'Infrastructure as Code', ['terraform', 'ansible', 'cloudformation'], 75, ['Terraform basics', 'State management']),
    b('obs', 'Monitoring & Observability', ['prometheus', 'grafana', 'monitoring', 'logging'], 70, ['Metrics and alerts', 'Tracing'], 'violet'),
  ] },
];

export const roleById = (id: string) => ROLE_BENCHMARKS.find((r) => r.id === id) ?? ROLE_BENCHMARKS[0];

/** Guess the target role from the resume headline and latest role titles. */
export function inferRole(r: Resume): string {
  const hay = [r.headline, ...r.experience.map((e) => e.role)].join(' ');
  return (ROLE_BENCHMARKS.find((x) => x.match.test(hay)) ?? ROLE_BENCHMARKS.find((x) => x.id === 'fullstack') ?? ROLE_BENCHMARKS[0]).id;
}

const mentions = (hay: string, term: string) => hay.includes(term.toLowerCase());

export type ProfileSignal = { level: number; evidence: string };

/**
 * Where the student stands on a skill today, from their resume alone:
 * listed in skills = 45, used in a project or job bullet = 65, shown with a number = 80.
 */
export function levelFromProfile(skill: Benchmark, r: Resume): ProfileSignal {
  const listed = skillList(r.skills).map((s) => s.toLowerCase());
  const inSkills = skill.aliases.some((a) => listed.some((s) => s === a || s.includes(a)));
  const bullets = [...r.experience.flatMap((e) => [e.role, ...lines(e.bullets)]), ...r.projects.flatMap((p) => [p.tech, ...lines(p.bullets)])].map((x) => x.toLowerCase());
  const used = bullets.filter((x) => skill.aliases.some((a) => mentions(x, a)));
  const proven = used.some((x) => /\d/.test(x));
  if (proven) { return { level: 80, evidence: 'Shown with a result in your resume' }; }
  if (used.length) { return { level: 65, evidence: 'Used in a project or role' }; }
  if (inSkills) { return { level: 45, evidence: 'Listed in your skills' }; }
  const anywhere = skill.aliases.some((a) => mentions(resumeText(r).toLowerCase(), a));
  return anywhere ? { level: 25, evidence: 'Mentioned only briefly' } : { level: 10, evidence: 'Not on your resume' };
}

export type GapRow = Benchmark & { current: number; evidence: string };

/** The role's skills with each starting level taken from the student's profile (never above the target). */
export function buildGaps(roleId: string, r: Resume): GapRow[] {
  return roleById(roleId).skills.map((s) => {
    const sig = levelFromProfile(s, r);
    return { ...s, current: Math.min(sig.level, s.target), evidence: sig.evidence };
  });
}
