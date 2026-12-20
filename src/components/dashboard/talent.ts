import { useMemo } from 'react';
import { useSynced } from '@/lib/sync';

/** A student's public card in the recruiter directory. Students publish and remove their own card. */
export type TalentCard = { id: string; name: string; headline: string; college: string; branch: string; cgpa: number; skills: string[]; city: string; target: string; availability: string; at: string };
export type TalentDoc = { people: Record<string, TalentCard> };
export const TALENT_KEY = 'syllabus-talent';

/** Cards real students published, newest first. Empty until someone opts in. */
export function useTalent(): TalentCard[] {
  const [doc] = useSynced<TalentDoc>(TALENT_KEY, { people: {} });
  return useMemo(() => Object.values(doc?.people ?? {}).sort((a, b) => b.at.localeCompare(a.at)), [doc]);
}
