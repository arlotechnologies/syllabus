const RESERVED_USERNAMES = new Set([
  'admin', 'administrator', 'root', 'system', 'support', 'help', 'contact',
  'syllabus', 'api', 'auth', 'login', 'logout', 'signup', 'register',
  'dashboard', 'student', 'mentor', 'mentors', 'organization', 'organizations',
  'recruiter', 'placement', 'events', 'courses', 'internships', 'jobs',
  'career', 'career-id', 'mock-tests', 'mock-interview', 'daily-challenge',
  'hiring-simulator', 'ats-checker', 'compiler', 'ai', 'u', 'settings',
  'profile', 'privacy', 'terms', 'security', 'legal', 'null', 'undefined',
]);

export function normalizeUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30);
}

export function isReservedUsername(username: string): boolean {
  return RESERVED_USERNAMES.has(normalizeUsername(username));
}

export function validateUsername(raw: string): { valid: boolean; normalized: string; error?: string } {
  const normalized = normalizeUsername(raw);
  if (normalized.length < 3) {
    return { valid: false, normalized, error: 'Username must be at least 3 characters (letters, numbers, hyphens).' };
  }
  if (normalized.length > 30) {
    return { valid: false, normalized, error: 'Username must be 30 characters or fewer.' };
  }
  if (isReservedUsername(normalized)) {
    return { valid: false, normalized, error: `"${normalized}" is a reserved Syllabus username.` };
  }
  return { valid: true, normalized };
}

/** Generates a guaranteed-unique username against an existing taken set. */
export function generateUniqueUsername(baseInput: string, taken: Set<string>): string {
  let base = normalizeUsername(baseInput);
  if (base.length < 3 || isReservedUsername(base)) {
    base = 'syllabus-user';
  }
  if (!taken.has(base) && !isReservedUsername(base)) {
    return base;
  }
  for (let i = 2; i < 10_000; i++) {
    const suffix = `-${i}`;
    const candidate = `${base.slice(0, 30 - suffix.length)}${suffix}`;
    if (!taken.has(candidate) && !isReservedUsername(candidate)) {
      return candidate;
    }
  }
  return `${base.slice(0, 21)}-${Date.now().toString(36).slice(-8)}`;
}

export function suggestUsernames(baseInput: string, taken: Set<string>, count = 3): string[] {
  const suggestions: string[] = [];
  const used = new Set(taken);
  for (let i = 0; i < count; i++) {
    const candidate = generateUniqueUsername(baseInput, used);
    suggestions.push(candidate);
    used.add(candidate);
  }
  return suggestions;
}
