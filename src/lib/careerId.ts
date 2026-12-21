import { normalizeUsername } from '@/lib/username';

export type SkillEvidenceLevel =
  | 'self-reported'
  | 'learning'
  | 'course-completed'
  | 'assessed'
  | 'project-demonstrated'
  | 'credential-verified';

export type CoverTemplateId = 'minimal' | 'developer' | 'ai' | 'electronics' | 'vlsi' | 'cloud';

export interface EducationRecord {
  id: string;
  institution: string;
  qualification: string;
  branch: string;
  graduationYear: string;
  gradingSystem: 'CGPA' | 'GPA' | 'Percentage';
  grade: string;
  status: 'Studying' | 'Graduated' | 'Completed';
}

export interface SkillEntry {
  id: string;
  name: string;
  category: string;
  evidence: SkillEvidenceLevel;
}

export interface ExperienceRecord {
  id: string;
  organization: string;
  title: string;
  type: 'Internship' | 'Full-time' | 'Part-time' | 'Freelance' | 'Research' | 'Volunteering' | 'Club Leadership';
  period: string;
  workMode: 'Remote' | 'Hybrid' | 'On-site';
  description: string;
}

export interface ProjectRecord {
  id: string;
  title: string;
  category: 'Personal' | 'Academic' | 'Professional' | 'Research';
  description: string;
  techStack: string[];
  githubUrl: string;
  liveUrl: string;
}

export interface CredentialRecord {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  credentialCode: string;
  verifyUrl: string;
  status: 'self-reported' | 'pending' | 'verified';
}

export interface VisibilitySettings {
  showEmail: boolean;
  showPhone: boolean;
  showCgpa: boolean;
  showEducation: boolean;
  showProjects: boolean;
  showExperience: boolean;
  showCredentials: boolean;
}

export const CAREER_STAGES = [
  'School student', 'Undergraduate', 'Postgraduate', 'Research scholar',
  'Fresher', 'Working professional', 'Freelancer', 'Educator',
] as const;

export type CareerStage = typeof CAREER_STAGES[number];

export interface CareerIdProfile {
  careerStage?: CareerStage;
  careerId: string;
  username: string;
  fullName: string;
  headline: string;
  summary: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  coverTemplate: CoverTemplateId;
  availability:
    | 'Open to opportunities'
    | 'Actively looking'
    | 'Seeking internships'
    | 'Open to freelance'
    | 'Not looking';
  targetRoles: string[];
  preferredWorkMode: 'Remote' | 'Hybrid' | 'On-site' | 'Any';
  preferredLocations: string;
  hasResume: boolean;
  resumeName: string;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  publicPublished: boolean;
  recruiterDiscoverable: boolean;
  education: EducationRecord[];
  skills: SkillEntry[];
  experiences: ExperienceRecord[];
  projects: ProjectRecord[];
  credentials: CredentialRecord[];
  visibility: VisibilitySettings;
  version: number;
  updatedAt: string;
}

export const COVER_TEMPLATES: { id: CoverTemplateId; label: string; className: string }[] = [
  { id: 'minimal', label: 'Syllabus Royal Blue', className: 'from-[#1D4ED8] via-[#2563EB] to-[#4F46E5]' },
  { id: 'developer', label: 'Software Developer', className: 'from-[#0F172A] via-[#1E3A8A] to-[#2563EB]' },
  { id: 'ai', label: 'AI & Data Engineer', className: 'from-[#1E1B4B] via-[#4338CA] to-[#2563EB]' },
  { id: 'electronics', label: 'Electronics & Systems', className: 'from-[#0F172A] via-[#1D4ED8] to-[#0891B2]' },
  { id: 'vlsi', label: 'FPGA & VLSI', className: 'from-[#0F172A] via-[#312E81] to-[#4F46E5]' },
  { id: 'cloud', label: 'Cloud & DevOps', className: 'from-[#0C4A6E] via-[#0284C7] to-[#2563EB]' },
];

export const EVIDENCE_META: Record<SkillEvidenceLevel, { label: string; cls: string }> = {
  'self-reported': { label: 'Self-reported', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
  learning: { label: 'Learning', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  'course-completed': { label: 'Course completed', cls: 'bg-cyan-50 text-cyan-800 border-cyan-200' },
  assessed: { label: 'Assessed', cls: 'bg-sky-50 text-[#1D4ED8] border-sky-200' },
  'project-demonstrated': { label: 'Project demo', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  'credential-verified': { label: 'Verified', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};

export const CAREER_ID_STORAGE_KEY = 'syllabus-career-id-v1';

export function safeHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) { return null; }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function generateCareerIdCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const buf = new Uint8Array(8);
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(buf);
  } else {
    for (let i = 0; i < 8; i++) { buf[i] = Math.floor(Math.random() * 256); }
  }
  let out = '';
  for (let i = 0; i < 8; i++) {
    out += chars[buf[i] % chars.length];
  }
  return `SYL-${out.slice(0, 4)}-${out.slice(4)}`;
}

export function createEmptyCareerId(): CareerIdProfile {
  return {
    careerId: generateCareerIdCode(),
    username: 'student-profile',
    fullName: '',
    headline: '',
    summary: '',
    email: '',
    phone: '',
    city: '',
    country: 'India',
    coverTemplate: 'minimal',
    availability: 'Open to opportunities',
    targetRoles: [],
    preferredWorkMode: 'Any',
    preferredLocations: '',
    hasResume: false,
    resumeName: '',
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: '',
    publicPublished: false,
    recruiterDiscoverable: false,
    education: [],
    skills: [],
    experiences: [],
    projects: [],
    credentials: [],
    visibility: {
      showEmail: false,
      showPhone: false,
      showCgpa: false,
      showEducation: true,
      showProjects: true,
      showExperience: true,
      showCredentials: true,
    },
    version: 1,
    updatedAt: new Date().toISOString(),
  };
}

export function loadCareerIdProfile(): CareerIdProfile {
  if (typeof window === 'undefined') { return createEmptyCareerId(); }
  try {
    const raw = window.localStorage.getItem(CAREER_ID_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CareerIdProfile>;
      if (parsed && typeof parsed.careerId === 'string') {
        return { ...createEmptyCareerId(), ...parsed };
      }
    }
  } catch {
    // ignore storage errors
  }
  // Seed gently from existing local resume if present
  const fresh = createEmptyCareerId();
  try {
    const resumeRaw = window.localStorage.getItem('syllabus-resume-v2');
    if (resumeRaw) {
      const r = JSON.parse(resumeRaw) as {
        name?: string; email?: string; phone?: string; headline?: string; location?: string;
        skills?: string; linkedin?: string; github?: string;
      };
      if (r.name) {
        fresh.fullName = r.name;
        fresh.username = normalizeUsername(r.name) || 'student-profile';
        fresh.hasResume = true;
        fresh.resumeName = `${r.name.replace(/\s+/g, '_')}_Resume.pdf`;
      }
      if (r.email) { fresh.email = r.email; }
      if (r.phone) { fresh.phone = r.phone; }
      if (r.headline) { fresh.headline = r.headline; }
      if (r.location) { fresh.city = r.location; }
      if (r.linkedin) { fresh.linkedinUrl = r.linkedin; }
      if (r.github) { fresh.githubUrl = r.github; }
      if (r.skills) {
        fresh.skills = r.skills.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 12).map((name, i) => ({
          id: `sk-seed-${i}`,
          name,
          category: 'Technical',
          evidence: 'self-reported',
        }));
      }
    }
  } catch {
    // ignore
  }
  return fresh;
}

export function saveCareerIdProfile(profile: CareerIdProfile): void {
  if (typeof window === 'undefined') { return; }
  try {
    window.localStorage.setItem(CAREER_ID_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore quota errors
  }
}

export function calculateCareerIdCompleteness(p: CareerIdProfile): {
  percent: number;
  status: string;
  sections: { id: string; label: string; weight: number; done: boolean; tip: string }[];
} {
  const sections = [
    { id: 'identity', label: 'Basic identity', weight: 10, done: Boolean(p.fullName.trim()), tip: 'Add your full name.' },
    { id: 'headline', label: 'Headline & summary', weight: 10, done: Boolean(p.headline.trim() && p.summary.trim().length >= 20), tip: 'Write a short professional headline and summary.' },
    { id: 'contact', label: 'Contact & location', weight: 10, done: Boolean(p.email.trim() && p.city.trim()), tip: 'Add your email and city.' },
    { id: 'education', label: 'Education', weight: 15, done: p.education.length > 0, tip: 'Add at least one education record.' },
    { id: 'skills', label: 'Skills Passport', weight: 15, done: p.skills.length >= 3, tip: 'Add at least 3 skills.' },
    { id: 'resume', label: 'Resume attached', weight: 15, done: p.hasResume, tip: 'Link or create your default resume.' },
    { id: 'work', label: 'Projects or experience', weight: 15, done: p.projects.length > 0 || p.experiences.length > 0, tip: 'Add a project or internship (freshers welcome!).' },
    { id: 'preferences', label: 'Career preferences', weight: 10, done: p.targetRoles.length > 0 && Boolean(p.availability), tip: 'Select at least one target role.' },
  ];
  const percent = sections.reduce((sum, s) => sum + (s.done ? s.weight : 0), 0);
  const status =
    percent === 100
      ? 'Career ID complete'
      : percent >= 90
        ? 'Almost complete'
        : percent >= 75
          ? 'Strong profile'
          : percent >= 50
            ? 'Developing professional identity'
            : percent >= 25
              ? 'Building profile'
              : 'Getting started';
  return { percent, status, sections };
}

/** Grounded headline suggestions using ONLY student-provided fields. */
export function suggestHeadlines(p: CareerIdProfile): string[] {
  const edu = p.education[0];
  const branch = edu?.branch || edu?.qualification || 'Student';
  const topSkills = p.skills.slice(0, 3).map((s) => s.name).join(', ');
  const role = p.targetRoles[0] || 'Opportunities';
  const out: string[] = [];
  out.push(`${branch} | Aspiring ${role}`);
  if (topSkills) {
    out.push(`${branch} · ${topSkills}`);
  }
  out.push(`${role} Candidate | Building real-world projects`);
  return out;
}
