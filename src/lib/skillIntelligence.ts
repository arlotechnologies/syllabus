/**
 * Syllabus Skill Intelligence — Evidence-Based Skill Gap Analyzer & Roadmap Engine.
 * Distinguishes Resume Alignment (self-reported) from Assessed Competency & Evidence Coverage.
 */

export type CompetencyLevel = 0 | 1 | 2 | 3 | 4 | 5;
export type EvidenceStatus =
  | 'not_assessed'
  | 'self_reported'
  | 'learning'
  | 'knowledge_assessed'
  | 'practically_assessed';

export type RoleSkillReq = {
  skill: string;
  targetLevel: CompetencyLevel;
  importance: 'essential' | 'preferred';
  weight: number;
  estHours: number;
  courseId?: string;
  bridgeTitle: string;
};

export type CareerRoleProfile = {
  id: string;
  title: string;
  domain: string;
  level: string;
  summary: string;
  skills: RoleSkillReq[];
};

export const LEVEL_LABELS: Record<CompetencyLevel, string> = {
  0: 'Unknown',
  1: 'Awareness',
  2: 'Foundation',
  3: 'Applied',
  4: 'Proficient',
  5: 'Advanced',
};

export const CAREER_ROLE_PROFILES: CareerRoleProfile[] = [
  {
    id: 'fullstack',
    title: 'Full-Stack Developer',
    domain: 'Software Engineering',
    level: 'Fresher / Entry',
    summary: 'Frontend interfaces, REST APIs, relational databases, and container basics.',
    skills: [
      { skill: 'JavaScript', targetLevel: 4, importance: 'essential', weight: 20, estHours: 10, courseId: 'web-foundations', bridgeTitle: 'Event Loop & Async JS' },
      { skill: 'React', targetLevel: 4, importance: 'essential', weight: 18, estHours: 10, courseId: 'react-modern', bridgeTitle: 'React Hooks & State' },
      { skill: 'TypeScript', targetLevel: 3, importance: 'preferred', weight: 10, estHours: 6, courseId: 'react-modern', bridgeTitle: 'TypeScript Generics' },
      { skill: 'Node.js', targetLevel: 3, importance: 'essential', weight: 16, estHours: 8, courseId: 'node-api', bridgeTitle: 'REST API Design' },
      { skill: 'SQL', targetLevel: 3, importance: 'essential', weight: 16, estHours: 8, courseId: 'sql-pg', bridgeTitle: 'SQL Joins & Transactions' },
      { skill: 'Git', targetLevel: 2, importance: 'preferred', weight: 8, estHours: 3, bridgeTitle: 'Git Branching Workflows' },
      { skill: 'Docker', targetLevel: 2, importance: 'preferred', weight: 12, estHours: 6, courseId: 'docker-basics', bridgeTitle: 'Container Fundamentals' },
    ],
  },
  {
    id: 'aiml',
    title: 'AI / ML Engineer',
    domain: 'Artificial Intelligence & Data',
    level: 'Fresher / Entry',
    summary: 'Python programming, data pipelines, machine learning models, and LLM fundamentals.',
    skills: [
      { skill: 'Python', targetLevel: 4, importance: 'essential', weight: 22, estHours: 10, courseId: 'py-start', bridgeTitle: 'Python Data Structures & OOP' },
      { skill: 'Pandas', targetLevel: 3, importance: 'essential', weight: 14, estHours: 6, courseId: 'py-data', bridgeTitle: 'Data Cleaning & Grouping' },
      { skill: 'NumPy', targetLevel: 3, importance: 'essential', weight: 12, estHours: 5, courseId: 'py-data', bridgeTitle: 'Vectorized Computing' },
      { skill: 'Machine Learning', targetLevel: 3, importance: 'essential', weight: 20, estHours: 14, bridgeTitle: 'Supervised ML Basics' },
      { skill: 'PyTorch', targetLevel: 3, importance: 'preferred', weight: 14, estHours: 10, bridgeTitle: 'Neural Network Training' },
      { skill: 'SQL', targetLevel: 3, importance: 'essential', weight: 10, estHours: 6, courseId: 'sql-pg', bridgeTitle: 'SQL Analytics Queries' },
      { skill: 'LLM', targetLevel: 2, importance: 'preferred', weight: 8, estHours: 6, bridgeTitle: 'RAG & Prompt Systems' },
    ],
  },
  {
    id: 'fpga_embedded',
    title: 'Embedded / FPGA Engineer',
    domain: 'Electronics & Semiconductor',
    level: 'Fresher / Entry',
    summary: 'Digital logic, Verilog HDL, microcontrollers, timing analysis, and embedded C.',
    skills: [
      { skill: 'Digital Electronics', targetLevel: 4, importance: 'essential', weight: 18, estHours: 10, bridgeTitle: 'Combinational & Sequential Logic' },
      { skill: 'Verilog', targetLevel: 4, importance: 'essential', weight: 20, estHours: 12, bridgeTitle: 'Verilog FSM Design' },
      { skill: 'C', targetLevel: 4, importance: 'essential', weight: 18, estHours: 10, bridgeTitle: 'Embedded C & Pointers' },
      { skill: 'FPGA', targetLevel: 3, importance: 'essential', weight: 14, estHours: 8, bridgeTitle: 'FPGA Architecture & Timing' },
      { skill: 'Embedded', targetLevel: 3, importance: 'essential', weight: 12, estHours: 8, bridgeTitle: 'MCU Peripherals (SPI/I2C/UART)' },
      { skill: 'RTOS', targetLevel: 2, importance: 'preferred', weight: 10, estHours: 6, bridgeTitle: 'FreeRTOS Task Scheduling' },
      { skill: 'Git', targetLevel: 2, importance: 'preferred', weight: 8, estHours: 3, bridgeTitle: 'Version Control for HDL' },
    ],
  },
  {
    id: 'cloud_devops',
    title: 'Cloud / DevOps Engineer',
    domain: 'Cloud & Infrastructure',
    level: 'Fresher / Entry',
    summary: 'Linux, networking, containers, CI/CD automation, and cloud platform fundamentals.',
    skills: [
      { skill: 'Linux', targetLevel: 3, importance: 'essential', weight: 18, estHours: 8, bridgeTitle: 'Linux Shell & Processes' },
      { skill: 'Docker', targetLevel: 4, importance: 'essential', weight: 20, estHours: 8, courseId: 'docker-basics', bridgeTitle: 'Docker Images & Compose' },
      { skill: 'Kubernetes', targetLevel: 3, importance: 'preferred', weight: 14, estHours: 10, bridgeTitle: 'Pods & Deployments' },
      { skill: 'Git', targetLevel: 3, importance: 'essential', weight: 12, estHours: 4, bridgeTitle: 'CI/CD & GitHub Actions' },
      { skill: 'AWS', targetLevel: 3, importance: 'essential', weight: 16, estHours: 10, bridgeTitle: 'IAM, EC2 & S3 Basics' },
      { skill: 'SQL', targetLevel: 2, importance: 'preferred', weight: 8, estHours: 5, courseId: 'sql-pg', bridgeTitle: 'Database Operations' },
      { skill: 'System Design', targetLevel: 3, importance: 'essential', weight: 12, estHours: 8, courseId: 'system-design', bridgeTitle: 'Scaling & Reliability' },
    ],
  },
  {
    id: 'data_analyst',
    title: 'Data Analyst',
    domain: 'Artificial Intelligence & Data',
    level: 'Fresher / Entry',
    summary: 'SQL querying, spreadsheets, Python data cleaning, and KPI storytelling.',
    skills: [
      { skill: 'SQL', targetLevel: 4, importance: 'essential', weight: 26, estHours: 10, courseId: 'sql-pg', bridgeTitle: 'Window Functions & Joins' },
      { skill: 'Python', targetLevel: 3, importance: 'essential', weight: 20, estHours: 10, courseId: 'py-start', bridgeTitle: 'Python Scripting Basics' },
      { skill: 'Pandas', targetLevel: 3, importance: 'essential', weight: 18, estHours: 8, courseId: 'py-data', bridgeTitle: 'Aggregations & Pivot Tables' },
      { skill: 'Excel', targetLevel: 3, importance: 'essential', weight: 16, estHours: 6, bridgeTitle: 'Formulas & Pivot Analysis' },
      { skill: 'Tableau', targetLevel: 2, importance: 'preferred', weight: 10, estHours: 5, bridgeTitle: 'KPI Dashboards' },
      { skill: 'Statistics', targetLevel: 3, importance: 'preferred', weight: 10, estHours: 6, bridgeTitle: 'Distributions & Hypothesis Tests' },
    ],
  },
];

export type SkillGapRow = {
  skill: string;
  importance: 'essential' | 'preferred';
  targetLevel: CompetencyLevel;
  currentLevel: CompetencyLevel;
  evidenceStatus: EvidenceStatus;
  priority: 'high' | 'medium' | 'low';
  estHours: number;
  courseId?: string;
  bridgeTitle: string;
  reason: string;
};

export type SkillGapAnalysis = {
  roleId: string;
  roleTitle: string;
  domain: string;
  resumeAlignmentPct: number;
  assessedAlignmentPct: number | null; // null when no assessed skills exist
  evidenceCoveragePct: number;
  totalGapHours: number;
  dailyHours: number;
  estimatedDays: number;
  estimatedWeeks: number;
  rows: SkillGapRow[];
  roadmap: { week: number; hours: number; items: string[] }[];
};

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasSkill(text: string, skill: string): boolean {
  const re = new RegExp(`(?:^|[^a-z0-9+#.])${escapeRe(skill.toLowerCase())}(?:$|[^a-z0-9+#.])`, 'i');
  return re.test(text);
}

export function analyzeSkillGap(opts: {
  roleId: string;
  resumeText: string;
  dailyHours?: number;
  assessedLevels?: Record<string, CompetencyLevel>;
}): SkillGapAnalysis {
  const role = CAREER_ROLE_PROFILES.find((r) => r.id === opts.roleId) ?? CAREER_ROLE_PROFILES[0];
  const lower = opts.resumeText.toLowerCase();
  const dailyHours = Math.max(0.5, Math.min(8, Number(opts.dailyHours) || 1.5));
  const assessed = opts.assessedLevels ?? {};

  const totalWeight = role.skills.reduce((s, x) => s + x.weight, 0);
  let resumeWeight = 0;
  let assessedWeight = 0;
  let assessedAlignSum = 0;
  let totalGapHours = 0;

  const rows: SkillGapRow[] = role.skills.map((req) => {
    const mentioned = hasSkill(lower, req.skill);
    const verifiedLvl = assessed[req.skill];
    const isAssessed = typeof verifiedLvl === 'number' && verifiedLvl > 0;

    if (mentioned) { resumeWeight += req.weight; }

    let currentLevel: CompetencyLevel = 0;
    let evidenceStatus: EvidenceStatus = 'not_assessed';
    let reason = 'No resume or assessment evidence found yet — start with a diagnostic or learning module.';

    if (isAssessed) {
      currentLevel = verifiedLvl;
      evidenceStatus = verifiedLvl >= 3 ? 'practically_assessed' : 'knowledge_assessed';
      assessedWeight += req.weight;
      assessedAlignSum += Math.min(1, verifiedLvl / req.targetLevel) * req.weight;
      reason = verifiedLvl >= req.targetLevel
        ? 'Assessed competency meets target role requirement.'
        : `Assessed at Level ${verifiedLvl}/${req.targetLevel} — targeted practice recommended.`;
    } else if (mentioned) {
      evidenceStatus = 'self_reported';
      reason = 'Self-reported in resume text. Take a diagnostic assessment to verify actual proficiency.';
    }

    const gapRatio = isAssessed
      ? Math.max(0, (req.targetLevel - currentLevel) / req.targetLevel)
      : mentioned
        ? 0.5 // Needs verification / applied reinforcement
        : 1.0;

    const estHours = Math.round(req.estHours * gapRatio);
    totalGapHours += estHours;

    const priority: SkillGapRow['priority'] =
      req.importance === 'essential' && (!isAssessed || currentLevel < req.targetLevel)
        ? 'high'
        : gapRatio > 0.4
          ? 'medium'
          : 'low';

    return {
      skill: req.skill,
      importance: req.importance,
      targetLevel: req.targetLevel,
      currentLevel,
      evidenceStatus,
      priority,
      estHours,
      courseId: req.courseId,
      bridgeTitle: req.bridgeTitle,
      reason,
    };
  });

  const resumeAlignmentPct = totalWeight > 0 ? Math.round((resumeWeight / totalWeight) * 100) : 0;
  const evidenceCoveragePct = totalWeight > 0 ? Math.round((assessedWeight / totalWeight) * 100) : 0;
  const assessedAlignmentPct = assessedWeight > 0 ? Math.round((assessedAlignSum / assessedWeight) * 100) : null;

  const estimatedDays = totalGapHours > 0 ? Math.ceil(totalGapHours / dailyHours) : 0;
  const estimatedWeeks = estimatedDays > 0 ? Math.max(1, Math.ceil(estimatedDays / 6)) : 0;

  // Build sequential weekly roadmap prioritized by importance & gap
  const sortedForPlan = [...rows]
    .filter((r) => r.estHours > 0)
    .sort((a, b) => {
      const pOrder = { high: 0, medium: 1, low: 2 };
      return pOrder[a.priority] - pOrder[b.priority] || b.estHours - a.estHours;
    });

  const weeklyCap = Math.max(4, Math.round(dailyHours * 6));
  const roadmap: { week: number; hours: number; items: string[] }[] = [];
  let curWeek = 1;
  let curHrs = 0;
  let curItems: string[] = [];

  for (const r of sortedForPlan) {
    if (curHrs > 0 && curHrs + r.estHours > weeklyCap) {
      roadmap.push({ week: curWeek, hours: curHrs, items: curItems });
      curWeek += 1;
      curHrs = 0;
      curItems = [];
    }
    curHrs += r.estHours;
    curItems.push(`${r.skill} (${r.bridgeTitle} · ${r.estHours}h)`);
  }
  if (curItems.length > 0) {
    roadmap.push({ week: curWeek, hours: curHrs, items: curItems });
  }

  return {
    roleId: role.id,
    roleTitle: role.title,
    domain: role.domain,
    resumeAlignmentPct,
    assessedAlignmentPct,
    evidenceCoveragePct,
    totalGapHours,
    dailyHours,
    estimatedDays,
    estimatedWeeks,
    rows,
    roadmap,
  };
}
