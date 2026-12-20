import { COURSES, type Course, type Level, type Unit } from '@/components/dashboard/courseData';

export type { Course, Level, Unit };

export type LearningPath = {
  id: string;
  title: string;
  domain: string;
  level: Level;
  estHours: number;
  summary: string;
  courseIds: string[];
  projects: string[];
  gradient: string;
};

export type TrustedSource = {
  name: string;
  domain: string;
  url: string;
  type: 'Official Docs' | 'Open Courseware' | 'Curated Tutorial';
};

/** Clean deduplicated courses derived from the existing Syllabus catalog. */
export function getAllCourses(): Course[] {
  return COURSES.map((c) => {
    const seen = new Set<string>();
    const cleanUnits = c.units.filter((u) => {
      const key = `${u.title.toLowerCase()}|${u.url}`;
      if (seen.has(key)) { return false; }
      seen.add(key);
      return true;
    });
    return { ...c, units: cleanUnits };
  });
}

export function getCourseById(id: string): Course | null {
  const k = id.trim().toLowerCase();
  return getAllCourses().find((c) => c.id.toLowerCase() === k) ?? null;
}

export function totalCourseMinutes(c: Course): number {
  return c.units.reduce((s, u) => s + (u.mins || 20), 0);
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'fullstack',
    title: 'Full-Stack Developer',
    domain: 'Web Development',
    level: 'Beginner',
    estHours: 90,
    summary: 'Master HTML/CSS, JavaScript, React, REST APIs, PostgreSQL, and containerized deployment.',
    courseIds: ['web-foundations', 'react-modern', 'node-api', 'sql-pg'],
    projects: ['Personal Portfolio', 'Student Dashboard', 'Full-Stack Job Tracker'],
    gradient: 'from-[#075E63] via-[#0D9488] to-[#0f172a]',
  },
  {
    id: 'python-ai',
    title: 'Python & Data Science / AI',
    domain: 'AI & Data Science',
    level: 'Beginner',
    estHours: 75,
    summary: 'Start from Python fundamentals, advance to NumPy, pandas, visualization, and real ML pipelines.',
    courseIds: ['py-start', 'py-data'],
    projects: ['CLI Expense Tracker', 'Placement Data Explorer'],
    gradient: 'from-[#0f172a] via-[#1d4ed8] to-[#0D9488]',
  },
  {
    id: 'java-backend',
    title: 'Java Backend Engineer',
    domain: 'Software Development',
    level: 'Beginner',
    estHours: 80,
    summary: 'Learn Core Java, OOP, Collections, Spring Boot APIs, and relational database design.',
    courseIds: ['java-core', 'sql-pg'],
    projects: ['Library Management System', 'Inventory REST API'],
    gradient: 'from-[#1e1b4b] via-[#3730a3] to-[#0D9488]',
  },
  {
    id: 'cloud-systems',
    title: 'Cloud, Docker & System Design',
    domain: 'Cloud & DevOps',
    level: 'Intermediate',
    estHours: 65,
    summary: 'Build scalable architectures, containerize services with Docker, and prepare for SDE interviews.',
    courseIds: ['docker-basics', 'system-design'],
    projects: ['Containerized API Stack', 'Rate Limiter Design Doc'],
    gradient: 'from-[#064e3b] via-[#047857] to-[#0284c7]',
  },
];

export const TRUSTED_SOURCES: TrustedSource[] = [
  { name: 'Python Docs', domain: 'Python', url: 'https://docs.python.org/3/tutorial/', type: 'Official Docs' },
  { name: 'MDN Web Docs', domain: 'Web & JS', url: 'https://developer.mozilla.org/', type: 'Official Docs' },
  { name: 'React Docs', domain: 'Frontend', url: 'https://react.dev/learn', type: 'Official Docs' },
  { name: 'PostgreSQL Docs', domain: 'Databases', url: 'https://www.postgresql.org/docs/', type: 'Official Docs' },
  { name: 'Docker Docs', domain: 'Containers', url: 'https://docs.docker.com/', type: 'Official Docs' },
  { name: 'NPTEL', domain: 'Engineering', url: 'https://nptel.ac.in/', type: 'Open Courseware' },
  { name: 'SWAYAM', domain: 'Higher Ed', url: 'https://swayam.gov.in/', type: 'Open Courseware' },
  { name: 'MIT OpenCourseWare', domain: 'CS & ECE', url: 'https://ocw.mit.edu/', type: 'Open Courseware' },
  { name: 'Google ML Crash Course', domain: 'AI / ML', url: 'https://developers.google.com/machine-learning/crash-course', type: 'Official Docs' },
  { name: 'PyTorch Tutorials', domain: 'Deep Learning', url: 'https://pytorch.org/tutorials/', type: 'Official Docs' },
  { name: 'Espressif Docs', domain: 'ESP32 / IoT', url: 'https://docs.espressif.com/', type: 'Official Docs' },
  { name: 'GeeksforGeeks', domain: 'DSA & CS', url: 'https://www.geeksforgeeks.org/', type: 'Curated Tutorial' },
];
