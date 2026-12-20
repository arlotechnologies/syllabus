/** Roles and shared-data rules. Safe to import from both server and client code. */
export type Role = 'student' | 'recruiter' | 'placement-officer' | 'hr' | 'admin';
export const ROLES_LIST: Role[] = ['student', 'recruiter', 'placement-officer', 'hr', 'admin'];
export const isRoleName = (v: unknown): v is Role => typeof v === 'string' && (ROLES_LIST as string[]).includes(v);

const STAFF: Role[] = ['recruiter', 'placement-officer', 'hr', 'admin'];
const PO: Role[] = ['placement-officer', 'admin'];
const HR: Role[] = ['hr', 'admin'];
const ALL = 'all' as const;

/**
 * Page documents that every signed-in user shares (one copy for the whole college).
 * Everything else is private to each user. `read` and `write` list the roles allowed.
 */
export const SHARED_KEYS: Record<string, { read: Role[] | typeof ALL; write: Role[] }> = {
  'syllabus-recruiter-jobs': { read: ALL, write: ['recruiter', 'admin'] },
  'syllabus-recruiter-pipeline': { read: STAFF, write: ['recruiter', 'hr', 'admin'] },
  'syllabus-recruiter-interviews': { read: STAFF, write: ['recruiter', 'admin'] },
  'syllabus-po-students': { read: STAFF, write: PO },
  'syllabus-po-companies': { read: STAFF, write: PO },
  'syllabus-po-drives': { read: ALL, write: PO },
  'syllabus-po-broadcasts': { read: STAFF, write: PO },
  'syllabus-po-announcements': { read: ALL, write: PO },
  'syllabus-po-accreditation': { read: STAFF, write: PO },
  'syllabus-question-bank': { read: ALL, write: ['admin'] },
  'syllabus-events': { read: ALL, write: PO },
  'syllabus-event-rsvps': { read: ALL, write: ['student', 'placement-officer', 'admin', 'recruiter', 'hr'] },
  // Public cards students choose to publish for recruiters (see Settings > Privacy).
  'syllabus-talent': { read: STAFF, write: ['student', 'admin'] },
  'syllabus-leaderboard': { read: ALL, write: ['student', 'admin'] },
  'syllabus-hr-pipeline': { read: STAFF, write: HR },
  'syllabus-hr-interviews': { read: STAFF, write: HR },
  'syllabus-hr-offers': { read: STAFF, write: HR },
};

export const canRead = (key: string, role: Role) => {
  const rule = SHARED_KEYS[key];
  return !rule || rule.read === ALL || rule.read.includes(role);
};
export const canWrite = (key: string, role: Role) => {
  const rule = SHARED_KEYS[key];
  return !rule || rule.write.includes(role);
};

/** Valid document keys: short, lowercase, no spaces. */
export const isValidKey = (key: string) => /^[a-z0-9][a-z0-9_.:-]{0,79}$/.test(key);
