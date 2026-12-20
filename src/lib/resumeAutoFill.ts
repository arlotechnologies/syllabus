import {
  loadCareerIdProfile,
  saveCareerIdProfile,
  type CareerIdProfile,
} from '@/lib/careerId';
import { normalizeUsername } from '@/lib/username';

export interface ParsedResumeFields {
  fullName: string;
  headline: string;
  summary: string;
  email: string;
  phone: string;
  city: string;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  skills: string[];
  education: { institution: string; qualification: string; graduationYear: string; grade: string }[];
  projects: { title: string; description: string }[];
  experience: { organization: string; title: string; period: string }[];
  certifications: string[];
  extractedFieldCount: number;
}

const KNOWN_SKILLS = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C', 'Go', 'Rust', 'SQL',
  'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'React', 'Next.js', 'Vue', 'Angular',
  'Node.js', 'Express', 'Spring Boot', 'Django', 'Flask', 'FastAPI', 'REST API',
  'GraphQL', 'HTML', 'CSS', 'Tailwind', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP',
  'Git', 'GitHub', 'Linux', 'CI/CD', 'Machine Learning', 'Deep Learning', 'TensorFlow',
  'PyTorch', 'NLP', 'RAG', 'LLM', 'Pandas', 'NumPy', 'Scikit-learn', 'Power BI',
  'Tableau', 'Excel', 'Figma', 'Verilog', 'SystemVerilog', 'FPGA', 'VLSI', 'Embedded C',
  'Arduino', 'ESP32', 'RTOS', 'Data Structures', 'Algorithms', 'System Design',
];

const SECTION_RE = /^(summary|objective|about|profile|skills|technical skills|education|academics|experience|work experience|internships?|projects?|certifications?|certificates?|achievements?|awards?)\s*:?\s*$/i;

function splitSections(lines: string[]): Record<string, string[]> {
  const out: Record<string, string[]> = { _header: [] };
  let current = '_header';
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { continue; }
    const m = line.match(SECTION_RE);
    if (m) {
      const key = m[1].toLowerCase();
      if (key.includes('skill')) { current = 'skills'; }
      else if (key.includes('edu') || key.includes('academ')) { current = 'education'; }
      else if (key.includes('exp') || key.includes('intern')) { current = 'experience'; }
      else if (key.includes('proj')) { current = 'projects'; }
      else if (key.includes('cert')) { current = 'certifications'; }
      else { current = 'summary'; }
      if (!out[current]) { out[current] = []; }
      continue;
    }
    if (!out[current]) { out[current] = []; }
    out[current].push(line);
  }
  return out;
}

/** Deterministically extracts structured profile fields from plain resume text without inventing data. */
export function parseResumeToFields(text: string): ParsedResumeFields {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const sections = splitSections(lines);

  const email = (text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/) ?? [''])[0].toLowerCase();
  const phone = (text.match(/(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?)?\d{3,5}[\s-]?\d{4,5}/) ?? [''])[0].trim();
  const linkedinRaw = (text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+/i) ?? [''])[0];
  const githubRaw = (text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9_-]+/i) ?? [''])[0];
  const linkedinUrl = linkedinRaw ? (linkedinRaw.startsWith('http') ? linkedinRaw : `https://${linkedinRaw}`) : '';
  const githubUrl = githubRaw ? (githubRaw.startsWith('http') ? githubRaw : `https://${githubRaw}`) : '';

  const portfolioMatch = (text.match(/https?:\/\/(?!(?:www\.)?(?:linkedin|github)\.com)[A-Za-z0-9.-]+\.[A-Za-z]{2,}(?:\/[^\s,)]*)?/i) ?? [''])[0];

  // Likely name: first short alphabetic header line that isn't an email/URL/phone
  const headerLines = sections._header ?? [];
  const nameCandidate = headerLines.find(
    (l) => !l.includes('@') && !l.includes('http') && !/\d{4,}/.test(l) && l.split(/\s+/).length >= 2 && l.split(/\s+/).length <= 4 && l.length <= 45
  ) ?? '';

  const headlineCandidate = headerLines.find(
    (l) => l !== nameCandidate && !l.includes('@') && !l.includes('http') && l.length >= 10 && l.length <= 90
  ) ?? '';

  const cityMatch = text.match(/\b(Hyderabad|Bengaluru|Bangalore|Chennai|Mumbai|Pune|Delhi|Noida|Gurugram|Gurgaon|Kolkata|Kochi|Coimbatore|Ahmedabad|Jaipur|Visakhapatnam)\b/i);
  const city = cityMatch ? cityMatch[1] : '';

  // Match known skills cleanly (case-insensitive word boundary)
  const skillsFound = KNOWN_SKILLS.filter((skill) => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^|[^A-Za-z0-9])${escaped}(?:$|[^A-Za-z0-9])`, 'i').test(text);
  });

  // Education lines
  const eduLines = sections.education ?? [];
  const education: ParsedResumeFields['education'] = [];
  if (eduLines.length > 0) {
    const joined = eduLines.slice(0, 4).join(' ');
    const qualMatch = joined.match(/\b(B\.?Tech|M\.?Tech|B\.?E\.?|B\.?Sc|M\.?Sc|BCA|MCA|MBA|Diploma|Ph\.?D)\b/i);
    const yearMatch = joined.match(/\b(20\d{2})\b/);
    const gradeMatch = joined.match(/\b(\d\.\d{1,2}\s*(?:\/\s*10|CGPA|GPA)?|\d{2}(?:\.\d{1,2})?\s*%)\b/i);
    education.push({
      institution: eduLines[0].slice(0, 120),
      qualification: qualMatch ? qualMatch[1] : 'Degree',
      graduationYear: yearMatch ? yearMatch[1] : '',
      grade: gradeMatch ? gradeMatch[1] : '',
    });
  }

  // Projects (up to 4)
  const projects: ParsedResumeFields['projects'] = (sections.projects ?? [])
    .filter((l) => l.length >= 8)
    .slice(0, 4)
    .map((l) => {
      const cleaned = l.replace(/^[-•*]\s*/, '');
      const [title, ...rest] = cleaned.split(/\s[—\-:|]\s/);
      return {
        title: (title || cleaned).slice(0, 80),
        description: rest.join(' - ').slice(0, 220),
      };
    });

  // Experience (up to 3)
  const experience: ParsedResumeFields['experience'] = (sections.experience ?? [])
    .filter((l) => l.length >= 8)
    .slice(0, 3)
    .map((l) => {
      const cleaned = l.replace(/^[-•*]\s*/, '');
      const period = (cleaned.match(/(?:20\d{2}|present|current|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec).{0,20}20\d{2}|20\d{2}\s*[-–]\s*present/i) ?? [''])[0];
      const parts = cleaned.split(/\s[—\-|@]\s/);
      return {
        title: (parts[0] || cleaned).slice(0, 80),
        organization: (parts[1] || 'Organization').slice(0, 80),
        period: period.slice(0, 40),
      };
    });

  const summary = (sections.summary ?? []).slice(0, 3).join(' ').slice(0, 500);
  const certifications = (sections.certifications ?? []).slice(0, 5).map((l) => l.replace(/^[-•*]\s*/, '').slice(0, 100));

  const extractedFieldCount = [
    Boolean(nameCandidate),
    Boolean(email),
    Boolean(phone),
    Boolean(city),
    Boolean(linkedinUrl),
    Boolean(githubUrl),
    Boolean(summary),
    skillsFound.length > 0,
    education.length > 0,
    projects.length > 0,
    experience.length > 0,
  ].filter(Boolean).length;

  return {
    fullName: nameCandidate,
    headline: headlineCandidate,
    summary,
    email,
    phone,
    city,
    linkedinUrl,
    githubUrl,
    portfolioUrl: portfolioMatch,
    skills: skillsFound,
    education,
    projects,
    experience,
    certifications,
    extractedFieldCount,
  };
}

/** Merges parsed resume fields into the student's local Career ID profile safely. */
export function applyParsedResumeToCareerId(
  parsed: ParsedResumeFields,
  fileName: string
): { profile: CareerIdProfile; updatedFields: string[] } {
  const cur = loadCareerIdProfile();
  const updatedFields: string[] = [];
  const next: CareerIdProfile = { ...cur };

  if (parsed.fullName) {
    next.fullName = parsed.fullName;
    if (cur.username === 'student-profile') {
      next.username = normalizeUsername(parsed.fullName) || cur.username;
    }
    updatedFields.push('Full Name');
  }
  if (parsed.headline) { next.headline = parsed.headline; updatedFields.push('Headline'); }
  if (parsed.summary) { next.summary = parsed.summary; updatedFields.push('Summary'); }
  if (parsed.email) { next.email = parsed.email; updatedFields.push('Email'); }
  if (parsed.phone) { next.phone = parsed.phone; updatedFields.push('Phone'); }
  if (parsed.city) { next.city = parsed.city; updatedFields.push('City'); }
  if (parsed.linkedinUrl) { next.linkedinUrl = parsed.linkedinUrl; updatedFields.push('LinkedIn'); }
  if (parsed.githubUrl) { next.githubUrl = parsed.githubUrl; updatedFields.push('GitHub'); }
  if (parsed.portfolioUrl) { next.portfolioUrl = parsed.portfolioUrl; updatedFields.push('Portfolio URL'); }

  if (fileName) {
    next.hasResume = true;
    next.resumeName = fileName;
    updatedFields.push('Resume');
  }

  if (parsed.skills.length > 0) {
    const existingNames = new Set(next.skills.map((s) => s.name.toLowerCase()));
    const added = parsed.skills
      .filter((name) => !existingNames.has(name.toLowerCase()))
      .map((name, i) => ({
        id: `sk-res-${Date.now()}-${i}`,
        name,
        category: 'Technical',
        evidence: 'self-reported' as const,
      }));
    if (added.length > 0) {
      next.skills = [...next.skills, ...added];
      updatedFields.push(`${added.length} Skills`);
    }
  }

  if (parsed.education.length > 0 && next.education.length === 0) {
    next.education = parsed.education.map((e, i) => ({
      id: `edu-res-${Date.now()}-${i}`,
      institution: e.institution,
      qualification: e.qualification,
      branch: '',
      graduationYear: e.graduationYear || '2027',
      gradingSystem: e.grade.includes('%') ? 'Percentage' : 'CGPA',
      grade: e.grade,
      status: 'Studying',
    }));
    updatedFields.push('Education');
  }

  if (parsed.projects.length > 0 && next.projects.length === 0) {
    next.projects = parsed.projects.map((p, i) => ({
      id: `proj-res-${Date.now()}-${i}`,
      title: p.title,
      category: 'Personal',
      description: p.description,
      techStack: [],
      githubUrl: '',
      liveUrl: '',
    }));
    updatedFields.push(`${parsed.projects.length} Projects`);
  }

  if (parsed.experience.length > 0 && next.experiences.length === 0) {
    next.experiences = parsed.experience.map((ex, i) => ({
      id: `exp-res-${Date.now()}-${i}`,
      organization: ex.organization,
      title: ex.title,
      type: 'Internship',
      period: ex.period,
      workMode: 'Remote',
      description: '',
    }));
    updatedFields.push(`${parsed.experience.length} Experience`);
  }

  next.version = cur.version + 1;
  next.updatedAt = new Date().toISOString();
  saveCareerIdProfile(next);
  return { profile: next, updatedFields };
}
