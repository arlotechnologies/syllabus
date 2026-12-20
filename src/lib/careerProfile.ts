/**
 * Syllabus Career Identity, Profile Completion Engine, Smart Auto-Fill Mapper & Opportunity Role Classifier.
 */

export type CareerProfile = {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  city: string;
  college: string;
  degree: string;
  branch: string;
  graduationYear: string;
  cgpa: string;
  skills: string[];
  hasResume: boolean;
  resumeLabel: string;
  projectsCount: number;
  experienceCount: number;
  targetRoles: string[];
  workMode: 'Remote' | 'Hybrid' | 'On-site' | 'Any';
  availableFrom: string;
  githubUrl: string;
  linkedinUrl: string;
  portfolioUrl: string;
};

export type CompletionResult = {
  percent: number;
  status: 'Getting started' | 'Building profile' | 'Almost ready' | 'Career ready' | 'Complete profile';
  sections: { id: string; label: string; weight: number; done: boolean; tip: string }[];
  missingTips: string[];
};

export function calculateProfileCompletion(p: CareerProfile): CompletionResult {
  const sections = [
    { id: 'personal', label: 'Personal information', weight: 10, done: Boolean(p.fullName.trim()), tip: 'Add your full name.' },
    { id: 'contact', label: 'Contact information', weight: 10, done: Boolean(p.email.trim() && p.phone.trim()), tip: 'Add email and mobile number.' },
    { id: 'education', label: 'Education details', weight: 15, done: Boolean(p.college.trim() && p.degree.trim() && p.graduationYear.trim()), tip: 'Complete college, degree, and graduation year.' },
    { id: 'skills', label: 'Technical & professional skills', weight: 15, done: p.skills.length >= 3, tip: 'Add at least 3 skills.' },
    { id: 'resume', label: 'Resume', weight: 15, done: p.hasResume, tip: 'Create or upload your default resume.' },
    { id: 'projects', label: 'Projects or experience', weight: 15, done: p.projectsCount > 0 || p.experienceCount > 0, tip: 'Add at least 1 academic project or internship.' },
    { id: 'preferences', label: 'Career preferences', weight: 10, done: p.targetRoles.length > 0, tip: 'Choose target roles or domains.' },
    { id: 'availability', label: 'Availability & work mode', weight: 5, done: Boolean(p.availableFrom.trim() || p.workMode), tip: 'Set preferred work mode or start date.' },
    { id: 'links', label: 'Professional links / portfolio', weight: 5, done: Boolean(p.linkedinUrl.trim() || p.githubUrl.trim() || p.portfolioUrl.trim()), tip: 'Add LinkedIn, GitHub, or portfolio URL.' },
  ];

  const percent = sections.reduce((sum, s) => sum + (s.done ? s.weight : 0), 0);
  const status: CompletionResult['status'] =
    percent >= 100
      ? 'Complete profile'
      : percent >= 90
        ? 'Career ready'
        : percent >= 70
          ? 'Almost ready'
          : percent >= 40
            ? 'Building profile'
            : 'Getting started';

  return { percent, status, sections, missingTips: sections.filter((s) => !s.done).map((s) => s.tip) };
}

export type AutoFillField = {
  key: string;
  label: string;
  value: string;
  source: string;
  autoFilled: boolean;
  required: boolean;
};

export function mapProfileToApplication(p: CareerProfile): {
  fields: AutoFillField[];
  autoFilledCount: number;
  totalRequired: number;
} {
  const fields: AutoFillField[] = [
    { key: 'fullName', label: 'Full name', value: p.fullName, source: 'personal.full_name', autoFilled: Boolean(p.fullName.trim()), required: true },
    { key: 'email', label: 'Email address', value: p.email, source: 'contact.email', autoFilled: Boolean(p.email.trim()), required: true },
    { key: 'phone', label: 'Mobile number', value: p.phone, source: 'contact.phone', autoFilled: Boolean(p.phone.trim()), required: true },
    { key: 'college', label: 'College / University', value: p.college, source: 'education.institution_name', autoFilled: Boolean(p.college.trim()), required: true },
    { key: 'degree', label: 'Degree & Branch', value: [p.degree, p.branch].filter(Boolean).join(' · '), source: 'education.degree', autoFilled: Boolean(p.degree.trim()), required: true },
    { key: 'graduationYear', label: 'Graduation year', value: p.graduationYear, source: 'education.graduation_year', autoFilled: Boolean(p.graduationYear.trim()), required: true },
    { key: 'skills', label: 'Key skills', value: p.skills.join(', '), source: 'skills.technical', autoFilled: p.skills.length > 0, required: true },
    { key: 'resume', label: 'Default resume', value: p.hasResume ? p.resumeLabel : '', source: 'documents.default_resume_id', autoFilled: p.hasResume, required: true },
    { key: 'portfolio', label: 'LinkedIn / GitHub / Portfolio', value: p.linkedinUrl || p.githubUrl || p.portfolioUrl, source: 'links.portfolio', autoFilled: Boolean(p.linkedinUrl || p.githubUrl || p.portfolioUrl), required: false },
  ];
  const required = fields.filter((f) => f.required);
  const autoFilledCount = required.filter((f) => f.autoFilled).length;
  return { fields, autoFilledCount, totalRequired: required.length };
}

/** Filters out unrelated senior/management/full-time roles from internship discovery. */
const SENIOR_ROLE_RE = /\b(senior|sr\.?|staff|principal|director|vp|vice\s*president|head\s*of|lead\s+engineer|engineering\s+manager|architect|manager|executive\s+director|10\+\s*years|7\+\s*years)\b/i;
const INTERN_RE = /\b(intern|internship|trainee|apprentice|co-op|student|campus|graduate\s+intern|summer\s+analyst|fellow)\b/i;

export function classifyOpportunityRole(title: string): 'internship' | 'full_time' | 'senior_excluded' {
  if (INTERN_RE.test(title)) { return 'internship'; }
  if (SENIOR_ROLE_RE.test(title)) { return 'senior_excluded'; }
  return 'full_time';
}

export function loadLocalCareerProfile(): CareerProfile {
  const fallback: CareerProfile = {
    fullName: 'Aarav Sharma',
    headline: 'B.Tech CSE · Full-Stack & AI Enthusiast',
    email: 'student@syllabus.edu',
    phone: '',
    city: 'Hyderabad',
    college: 'Syllabus Partner Institute',
    degree: 'B.Tech',
    branch: 'Computer Science',
    graduationYear: '2027',
    cgpa: '8.6',
    skills: ['Python', 'React', 'TypeScript', 'SQL'],
    hasResume: false,
    resumeLabel: 'Resume_2027.pdf',
    projectsCount: 2,
    experienceCount: 0,
    targetRoles: ['Software Intern', 'AI/ML Intern'],
    workMode: 'Remote',
    availableFrom: 'Immediate',
    githubUrl: '',
    linkedinUrl: '',
    portfolioUrl: '',
  };
  if (typeof window === 'undefined') { return fallback; }
  try {
    const raw = window.localStorage.getItem('syllabus-resume-v2') ?? window.localStorage.getItem('syllabus-resume');
    if (raw) {
      const r = JSON.parse(raw) as {
        name?: string; email?: string; phone?: string; location?: string; headline?: string;
        skills?: string; education?: { degree?: string; school?: string; period?: string; score?: string }[];
        projects?: unknown[]; experience?: unknown[]; linkedin?: string; github?: string;
      };
      const edu = r.education?.[0];
      const skills = (r.skills ?? '').split(',').map((s) => s.trim()).filter(Boolean);
      return {
        ...fallback,
        fullName: r.name?.trim() || fallback.fullName,
        headline: r.headline?.trim() || fallback.headline,
        email: r.email?.trim() || fallback.email,
        phone: r.phone?.trim() || fallback.phone,
        city: r.location?.trim() || fallback.city,
        college: edu?.school?.trim() || fallback.college,
        degree: edu?.degree?.trim() || fallback.degree,
        cgpa: edu?.score?.trim() || fallback.cgpa,
        skills: skills.length ? skills : fallback.skills,
        hasResume: Boolean(r.name?.trim() || skills.length),
        resumeLabel: r.name ? `${r.name.replace(/\s+/g, '_')}_Resume.pdf` : fallback.resumeLabel,
        projectsCount: Array.isArray(r.projects) ? r.projects.length : fallback.projectsCount,
        experienceCount: Array.isArray(r.experience) ? r.experience.length : fallback.experienceCount,
        linkedinUrl: r.linkedin?.trim() || '',
        githubUrl: r.github?.trim() || '',
      };
    }
  } catch { /* ignore */ }
  return fallback;
}
