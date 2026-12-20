/**
 * Syllabus ATS Studio — Deterministic Resume Analysis & Job Match Engine (v2.0).
 * Separates General Resume Score (100 pts) from Target Job Match Score (100 pts).
 * NOTE: Produces estimated ATS compatibility & resume quality scores — not guaranteed employer outcomes.
 */

export const SCORING_VERSION = 'ats-studio-v2.0';

export type CareerProfileId =
  | 'fresher'
  | 'software'
  | 'aiml'
  | 'ece_vlsi'
  | 'data'
  | 'product';

export const CAREER_PROFILES: Record<CareerProfileId, { label: string; minWords: number; maxWords: number; focusSkills: string[] }> = {
  fresher: { label: 'Fresher / Internship', minWords: 180, maxWords: 550, focusSkills: ['python', 'java', 'c++', 'sql', 'git', 'html', 'css', 'javascript', 'react', 'communication'] },
  software: { label: 'Software Engineer', minWords: 220, maxWords: 750, focusSkills: ['typescript', 'javascript', 'react', 'node', 'python', 'java', 'sql', 'docker', 'git', 'rest', 'api', 'aws'] },
  aiml: { label: 'AI / ML Engineer', minWords: 220, maxWords: 750, focusSkills: ['python', 'pytorch', 'tensorflow', 'machine learning', 'llm', 'rag', 'sql', 'pandas', 'numpy', 'docker', 'nlp'] },
  ece_vlsi: { label: 'ECE / Embedded / VLSI', minWords: 200, maxWords: 700, focusSkills: ['c', 'verilog', 'systemverilog', 'fpga', 'embedded', 'esp32', 'rtos', 'spi', 'i2c', 'uart', 'pcb', 'matlab'] },
  data: { label: 'Data Analyst', minWords: 200, maxWords: 700, focusSkills: ['sql', 'python', 'excel', 'tableau', 'power bi', 'pandas', 'statistics', 'etl', 'dashboard'] },
  product: { label: 'Product / Business', minWords: 200, maxWords: 700, focusSkills: ['product', 'roadmap', 'analytics', 'sql', 'metrics', 'research', 'stakeholder', 'kpi', 'strategy'] },
};

export type FindingSeverity = 'critical' | 'high' | 'medium' | 'low' | 'pass';
export type FindingCategory = 'parsing' | 'structure' | 'content' | 'skills' | 'readability' | 'contact';

export type AtsFinding = {
  id: string;
  category: FindingCategory;
  severity: FindingSeverity;
  title: string;
  detail: string;
  suggestion?: string;
};

export type CategoryScore = {
  id: FindingCategory;
  label: string;
  weight: number;
  score: number; // 0..weight
  percent: number; // 0..100
};

export type JobMatchResult = {
  score: number; // 0..100
  matchedSkills: string[];
  missingSkills: string[];
  totalExtracted: number;
  note: string;
};

export type AtsReport = {
  id: string;
  scoringVersion: string;
  analyzedAt: string;
  fileName: string;
  careerProfile: CareerProfileId;
  wordCount: number;
  bulletCount: number;
  overallScore: number;
  classification: string;
  categories: CategoryScore[];
  findings: AtsFinding[];
  extractedSkills: string[];
  sectionsFound: string[];
  contactFound: { email: boolean; phone: boolean; linkedin: boolean; github: boolean };
  jobMatch: JobMatchResult | null;
  extractedTextPreview: string;
};

const ACTION_VERBS = [
  'built', 'developed', 'designed', 'implemented', 'engineered', 'created', 'led', 'optimized',
  'improved', 'reduced', 'increased', 'automated', 'deployed', 'launched', 'analyzed', 'delivered',
  'architected', 'integrated', 'tested', 'validated', 'scaled', 'migrated', 'resolved', 'mentored',
];

const WEAK_PHRASES = [
  'responsible for', 'worked on', 'helped with', 'assisted in', 'duties included', 'hardworking',
  'team player', 'go-getter', 'passionate about', 'synergy', 'various tasks',
];

const SECTION_PATTERNS: { key: string; re: RegExp }[] = [
  { key: 'Summary', re: /\b(summary|objective|profile|about me)\b/i },
  { key: 'Education', re: /\b(education|academic|qualifications|degree)\b/i },
  { key: 'Experience', re: /\b(experience|employment|work history|internships?)\b/i },
  { key: 'Projects', re: /\b(projects?|personal projects|academic projects)\b/i },
  { key: 'Skills', re: /\b(skills|technical skills|core competencies|technologies)\b/i },
  { key: 'Certifications', re: /\b(certifications?|certificates|licenses)\b/i },
  { key: 'Achievements', re: /\b(achievements?|awards?|honors?|publications?)\b/i },
];

const SKILL_DICTIONARY = [
  'python', 'java', 'c++', 'c', 'javascript', 'typescript', 'react', 'next.js', 'node.js', 'node',
  'express', 'sql', 'postgresql', 'mysql', 'mongodb', 'redis', 'docker', 'kubernetes', 'aws', 'azure',
  'gcp', 'git', 'github', 'linux', 'rest', 'api', 'graphql', 'html', 'css', 'tailwind', 'pytorch',
  'tensorflow', 'machine learning', 'deep learning', 'nlp', 'llm', 'rag', 'pandas', 'numpy', 'scikit-learn',
  'tableau', 'power bi', 'excel', 'statistics', 'etl', 'verilog', 'systemverilog', 'fpga', 'embedded',
  'esp32', 'arduino', 'rtos', 'freertos', 'spi', 'i2c', 'uart', 'pcb', 'matlab', 'fastapi', 'django',
  'flask', 'spring boot', 'figma', 'product management', 'agile', 'scrum', 'jira', 'ci/cd',
];

const clamp = (n: number, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(n)));

export function classifyScore(score: number): string {
  if (score >= 90) { return 'Excellent compatibility'; }
  if (score >= 80) { return 'Strong resume'; }
  if (score >= 70) { return 'Good, with improvements'; }
  if (score >= 60) { return 'Needs optimization'; }
  if (score >= 40) { return 'Significant improvements needed'; }
  return 'Major issues detected';
}

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsTerm(text: string, term: string): boolean {
  const re = new RegExp(`(?:^|[^a-z0-9+#.])${escapeRe(term.toLowerCase())}(?:$|[^a-z0-9+#.])`, 'i');
  return re.test(text);
}

export function analyzeResumeText(opts: {
  text: string;
  fileName?: string;
  careerProfile?: CareerProfileId;
  jobDescription?: string;
}): AtsReport {
  const raw = opts.text.replace(/\r\n/g, '\n').trim();
  const lower = raw.toLowerCase();
  const profileId: CareerProfileId = opts.careerProfile && CAREER_PROFILES[opts.careerProfile] ? opts.careerProfile : 'fresher';
  const profile = CAREER_PROFILES[profileId];

  const words = raw.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
  const bullets = lines.filter((l) => /^([-•*▪]|\d+\.)\s+/.test(l));
  const bulletCount = bullets.length;

  const findings: AtsFinding[] = [];
  const sectionsFound = SECTION_PATTERNS.filter((s) => s.re.test(raw)).map((s) => s.key);
  const extractedSkills = SKILL_DICTIONARY.filter((sk) => containsTerm(lower, sk));

  const emailMatch = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(raw);
  const phoneMatch = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4}/.test(raw);
  const linkedinMatch = /linkedin\.com\/in\/|linkedin/i.test(raw);
  const githubMatch = /github\.com\/|github/i.test(raw);

  // 1. Parsing compatibility (25 pts)
  let parsingPct = 100;
  const weirdChars = (raw.match(/[^\x09\x0A\x0D\x20-\x7E₹•▪–—’‘“”]/g) ?? []).length;
  if (wordCount < 60) {
    parsingPct -= 55;
    findings.push({
      id: 'parse-thin', category: 'parsing', severity: 'critical',
      title: 'Very little extractable text detected',
      detail: `Only ${wordCount} words could be extracted. Image-based or graphic-heavy resumes often fail ATS parsing.`,
      suggestion: 'Export as a text-selectable single-column PDF or DOCX.',
    });
  } else {
    findings.push({
      id: 'parse-ok', category: 'parsing', severity: 'pass',
      title: 'Readable text extracted successfully',
      detail: `Extracted ${wordCount} words across ${lines.length} lines cleanly.`,
    });
  }
  if (weirdChars > 12) {
    parsingPct -= 20;
    findings.push({
      id: 'parse-symbols', category: 'parsing', severity: 'high',
      title: 'Unusual special characters detected',
      detail: `${weirdChars} non-standard glyphs found, which may confuse legacy ATS parsers.`,
      suggestion: 'Replace decorative icons or custom bullet glyphs with standard bullets (• or -).',
    });
  }
  parsingPct = clamp(parsingPct);

  // 2. Structure (15 pts)
  const requiredSections = ['Education', 'Skills'];
  const recommendedSections = ['Projects', 'Experience', 'Summary'];
  let structPct = 0;
  requiredSections.forEach((s) => { if (sectionsFound.includes(s)) { structPct += 25; } });
  const recHit = recommendedSections.filter((s) => sectionsFound.includes(s)).length;
  structPct += Math.min(50, recHit * 20);
  structPct = clamp(structPct);

  if (sectionsFound.length >= 4) {
    findings.push({
      id: 'struct-good', category: 'structure', severity: 'pass',
      title: 'Recognizable section headings',
      detail: `Detected sections: ${sectionsFound.join(', ')}.`,
    });
  } else {
    findings.push({
      id: 'struct-missing', category: 'structure', severity: 'high',
      title: 'Add standard section headings',
      detail: `Only ${sectionsFound.length} standard sections found (${sectionsFound.join(', ') || 'none'}).`,
      suggestion: 'Use clear headings: Summary, Education, Experience, Projects, and Skills.',
    });
  }

  // 3. Content & achievement quality (25 pts)
  const verbHits = ACTION_VERBS.filter((v) => containsTerm(lower, v));
  const metricMatches = raw.match(/\b\d+(?:\.\d+)?\s?(?:%|x|ms|s|k|m|lpa|users|requests|clients|hours|days|projects|apis|ms)?\b/gi) ?? [];
  const weakHits = WEAK_PHRASES.filter((p) => lower.includes(p));

  let contentPct = 20;
  contentPct += Math.min(30, verbHits.length * 6);
  contentPct += Math.min(35, metricMatches.length * 7);
  contentPct -= Math.min(25, weakHits.length * 8);
  contentPct = clamp(contentPct);

  if (verbHits.length >= 4) {
    findings.push({ id: 'content-verbs-ok', category: 'content', severity: 'pass', title: 'Strong action verbs used', detail: `Found ${verbHits.length} strong verbs (e.g., ${verbHits.slice(0, 4).join(', ')}).` });
  } else {
    findings.push({
      id: 'content-verbs-low', category: 'content', severity: 'medium',
      title: 'Use stronger action verbs',
      detail: `Only ${verbHits.length} strong action verbs detected.`,
      suggestion: 'Start bullets with verbs like Built, Implemented, Reduced, Automated, or Delivered.',
    });
  }

  if (metricMatches.length >= 3) {
    findings.push({ id: 'content-metrics-ok', category: 'content', severity: 'pass', title: 'Achievements include numbers', detail: `Detected ${metricMatches.length} numeric indicators supporting your impact.` });
  } else {
    findings.push({
      id: 'content-metrics-low', category: 'content', severity: 'high',
      title: 'Add measurable outcomes where truthful',
      detail: 'Few quantified metrics were detected in your bullets.',
      suggestion: 'Add real scale, latency, accuracy, or team metrics — never invent numbers.',
    });
  }

  if (weakHits.length > 0) {
    findings.push({
      id: 'content-weak', category: 'content', severity: 'medium',
      title: 'Replace vague or passive phrases',
      detail: `Found: ${weakHits.slice(0, 4).join(', ')}.`,
      suggestion: 'Swap generic phrases for specific technical contributions and results.',
    });
  }

  // 4. Skills presentation (10 pts)
  const focusHits = profile.focusSkills.filter((sk) => extractedSkills.includes(sk));
  const skillsPct = clamp(Math.min(100, extractedSkills.length * 11 + focusHits.length * 6));
  if (extractedSkills.length >= 6) {
    findings.push({ id: 'skills-ok', category: 'skills', severity: 'pass', title: 'Good technical skill coverage', detail: `Recognized ${extractedSkills.length} skills including ${extractedSkills.slice(0, 5).join(', ')}.` });
  } else {
    findings.push({
      id: 'skills-low', category: 'skills', severity: 'medium',
      title: 'List relevant core skills clearly',
      detail: `Only ${extractedSkills.length} dictionary skills detected for ${profile.label}.`,
      suggestion: `Include relevant skills you genuinely know (e.g., ${profile.focusSkills.slice(0, 5).join(', ')}).`,
    });
  }

  // 5. Readability & formatting (15 pts)
  let readPct = 100;
  if (wordCount < profile.minWords) {
    readPct -= 25;
    findings.push({
      id: 'read-short', category: 'readability', severity: 'medium',
      title: 'Resume may be too concise for target role',
      detail: `${wordCount} words found (recommended for ${profile.label}: ${profile.minWords}–${profile.maxWords} words).`,
      suggestion: 'Elaborate on key projects, tools used, and concrete outcomes.',
    });
  } else if (wordCount > profile.maxWords + 250) {
    readPct -= 20;
    findings.push({
      id: 'read-long', category: 'readability', severity: 'medium',
      title: 'Resume is quite long',
      detail: `${wordCount} words found. Recruiters often scan resumes in under 10 seconds.`,
      suggestion: 'Trim redundant details and tighten bullets to 1–2 lines each.',
    });
  } else {
    findings.push({ id: 'read-len-ok', category: 'readability', severity: 'pass', title: 'Context-appropriate length', detail: `${wordCount} words fits well for ${profile.label}.` });
  }
  if (bulletCount < 3) {
    readPct -= 20;
    findings.push({
      id: 'read-bullets', category: 'readability', severity: 'medium',
      title: 'Use structured bullet points',
      detail: `Only ${bulletCount} bullet lines detected.`,
      suggestion: 'Break dense paragraphs into concise, scannable bullet points.',
    });
  }
  readPct = clamp(readPct);

  // 6. Contact & identity (10 pts)
  let contactPct = 0;
  if (emailMatch) { contactPct += 45; }
  if (phoneMatch) { contactPct += 35; }
  if (linkedinMatch || githubMatch) { contactPct += 20; }
  contactPct = clamp(contactPct);

  if (emailMatch && phoneMatch) {
    findings.push({ id: 'contact-ok', category: 'contact', severity: 'pass', title: 'Email and phone extracted', detail: 'Recruiters can reliably contact you.' });
  } else {
    findings.push({
      id: 'contact-missing', category: 'contact', severity: 'critical',
      title: 'Missing extractable contact details',
      detail: `${!emailMatch ? 'Email missing. ' : ''}${!phoneMatch ? 'Phone number missing.' : ''}`.trim(),
      suggestion: 'Place your email and phone in plain text inside the main document body (not a graphic header).',
    });
  }

  const categories: CategoryScore[] = [
    { id: 'parsing', label: 'ATS Compatibility', weight: 25, score: Math.round((parsingPct / 100) * 25), percent: parsingPct },
    { id: 'structure', label: 'Resume Structure', weight: 15, score: Math.round((structPct / 100) * 15), percent: structPct },
    { id: 'content', label: 'Content Quality', weight: 25, score: Math.round((contentPct / 100) * 25), percent: contentPct },
    { id: 'skills', label: 'Skills & Relevance', weight: 10, score: Math.round((skillsPct / 100) * 10), percent: skillsPct },
    { id: 'readability', label: 'Readability & Format', weight: 15, score: Math.round((readPct / 100) * 15), percent: readPct },
    { id: 'contact', label: 'Contact & Identity', weight: 10, score: Math.round((contactPct / 100) * 10), percent: contactPct },
  ];

  const overallScore = clamp(categories.reduce((s, c) => s + c.score, 0));

  // Separate Target Job Match Score
  let jobMatch: JobMatchResult | null = null;
  const jd = opts.jobDescription?.trim() ?? '';
  if (jd.length >= 20) {
    const jdLower = jd.toLowerCase();
    const jdSkills = SKILL_DICTIONARY.filter((sk) => containsTerm(jdLower, sk));
    const matchedSkills = jdSkills.filter((sk) => extractedSkills.includes(sk));
    const missingSkills = jdSkills.filter((sk) => !extractedSkills.includes(sk));
    const score = jdSkills.length > 0 ? clamp((matchedSkills.length / jdSkills.length) * 100) : 0;
    jobMatch = {
      score,
      matchedSkills,
      missingSkills,
      totalExtracted: jdSkills.length,
      note: 'Missing items mean "not evidenced in resume text" — only add skills you genuinely possess.',
    };
  }

  return {
    id: `ats-${Date.now().toString(36)}`,
    scoringVersion: SCORING_VERSION,
    analyzedAt: new Date().toISOString(),
    fileName: opts.fileName || 'Pasted Resume',
    careerProfile: profileId,
    wordCount,
    bulletCount,
    overallScore,
    classification: classifyScore(overallScore),
    categories,
    findings: findings.sort((a, b) => {
      const order: Record<FindingSeverity, number> = { critical: 0, high: 1, medium: 2, low: 3, pass: 4 };
      return order[a.severity] - order[b.severity];
    }),
    extractedSkills,
    sectionsFound,
    contactFound: { email: emailMatch, phone: phoneMatch, linkedin: linkedinMatch, github: githubMatch },
    jobMatch,
    extractedTextPreview: raw.slice(0, 2500),
  };
}
