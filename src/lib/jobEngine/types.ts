/* ──────── Unified Job Engine Types ──────── */

export type JobSource = 'greenhouse' | 'remoteok' | 'arbeitnow' | 'himalayas' | 'freejobalert' | 'startup-map';

export interface UnifiedJob {
  id: string;
  title: string;
  company: string;
  companyLogo: string | null;
  location: string;
  type: string;       // Full time, Internship, Contract, Remote, Govt, etc.
  category: string;
  ctcLabel: string;
  skills: string[];
  about: string;
  applyUrl: string;   // Direct link to the employer/portal apply page
  source: JobSource;
  sourceName: string;  // Human-readable source name
  postedAt: string;    // ISO date
  isGovt: boolean;
  tags: string[];
}

export interface SourceMeta {
  source: JobSource;
  label: string;
  count: number;
  fetchedAt: string;
  error: string | null;
}

export interface JobCache {
  lastFetchedAt: string;
  nextRefreshAt: string;
  totalJobs: number;
  jobs: UnifiedJob[];
  sources: SourceMeta[];
}

/* ─── Utility helpers ─── */

export function stripHtml(html: string): string {
  if (!html) {return '';}
  return html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/?(p|div|li|ul|ol|h[1-6]|tr|td|th|table|tbody|thead|section|article|header|footer|span|a|strong|b|i|em)[^>]*>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&rsquo;/g, "'").replace(/&ldquo;/g, '"').replace(/&rdquo;/g, '"')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

const TECH_SKILLS = [
  'Java','Python','C++','C#','Go','Rust','JavaScript','TypeScript','Ruby','PHP','Kotlin','Swift','Scala',
  'React','Next.js','Vue','Angular','Svelte','Node.js','Express','Django','Flask','FastAPI','Spring Boot','.NET','Rails','Laravel',
  'AWS','Azure','GCP','Docker','Kubernetes','Terraform','Jenkins','CI/CD','Linux','Git',
  'PostgreSQL','MySQL','MongoDB','Redis','Elasticsearch','Kafka','RabbitMQ','DynamoDB','Cassandra',
  'SQL','NoSQL','GraphQL','REST','gRPC','WebSocket',
  'Machine Learning','Deep Learning','NLP','Computer Vision','PyTorch','TensorFlow',
  'React Native','Flutter','iOS','Android',
  'HTML','CSS','Tailwind','Figma',
  'System Design','DSA','Data Structures','Algorithms','Microservices','DevOps',
  'Spark','Hadoop','Airflow','ETL','Data Science','Data Engineering',
  'Blockchain','Web3','Solidity',
  'Power BI','Tableau','SAP','Salesforce',
];
const SKILL_RE = TECH_SKILLS.map(s => ({ s, r: new RegExp(`\\b${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i') }));

export function extractSkills(text: string): string[] {
  const found: string[] = [];
  for (const { s, r } of SKILL_RE) {if (r.test(text)) {found.push(s);}}
  return found.length > 0 ? found.slice(0, 8) : [];
}

export function daysAgo(dateStr: string): number {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) {return 0;}
  return Math.max(0, Math.floor((Date.now() - d.getTime()) / 86400000));
}

