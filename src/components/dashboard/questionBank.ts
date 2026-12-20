'use client';
import { useMemo } from 'react';
import { useSynced } from '@/lib/sync';
import { PRACTICE_ROLES, QUESTION_BANK, type PracticeRole } from './practiceData';

/**
 * The admin-managed question bank. Admins add and edit questions on the Question Bank page; they are stored in
 * one shared document, so every student sees changes live. They are merged into the built-in practice data.
 */
export type BankKind = 'mcq' | 'interview' | 'qa';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type BankItem = {
  id: string; kind: BankKind;
  /** mcq / interview: a practice role id (backend, frontend...). qa: a subject name (DBMS, OS...). */
  subject: string;
  q: string; difficulty: Difficulty;
  options?: string[]; answer?: number; why?: string; // mcq
  keywords?: string[];                                // interview
  a?: string;                                         // qa
  tag?: string;                                       // e.g. "Google 2026", shown as a badge
  updatedAt: string;
};
export const BANK_KEY = 'syllabus-question-bank';
export type BankDoc = { items: BankItem[] };

/** Check an item before it is saved. Returns an error message, or '' when it is fine. */
export function validateItem(i: Partial<BankItem>): string {
  if (!i.q?.trim() || i.q.trim().length < 8) { return 'The question needs at least 8 characters.'; }
  if (!i.subject?.trim()) { return 'Pick a subject.'; }
  if (i.kind === 'mcq') {
    const opts = (i.options ?? []).map((o) => o.trim()).filter(Boolean);
    if (opts.length < 2) { return 'Give at least two options.'; }
    if (i.answer === undefined || i.answer < 0 || i.answer >= (i.options ?? []).length || !(i.options ?? [])[i.answer]?.trim()) { return 'Mark which option is correct.'; }
  }
  if (i.kind === 'interview' && !(i.keywords ?? []).length) { return 'Add at least one keyword a good answer should mention.'; }
  if (i.kind === 'qa' && !i.a?.trim()) { return 'Write the model answer.'; }
  return '';
}

export function useQuestionBank() {
  const [doc, setDoc, ready] = useSynced<BankDoc>(BANK_KEY, { items: [] });
  const items = doc?.items ?? [];

  /** The built-in practice roles with admin questions added. */
  const roles: PracticeRole[] = useMemo(() => PRACTICE_ROLES.map((r) => ({
    ...r,
    test: [...r.test, ...items.filter((x) => x.kind === 'mcq' && x.subject === r.id).map((x) => ({ q: x.q, options: (x.options ?? []).filter((o) => o.trim()), answer: x.answer ?? 0, why: x.why ?? '' }))],
    interview: [...r.interview, ...items.filter((x) => x.kind === 'interview' && x.subject === r.id).map((x) => ({ q: x.q, keywords: x.keywords ?? [] }))],
  })), [items]);

  /** Subject -> questions for the Interview Prep page. */
  const bank = useMemo(() => {
    const out: Record<string, { q: string; a: string; tag?: string; difficulty?: Difficulty }[]> = {};
    for (const [s, list] of Object.entries(QUESTION_BANK)) { out[s] = list.map((x) => ({ q: x.q, a: x.a })); }
    for (const x of items.filter((i) => i.kind === 'qa')) { (out[x.subject] ??= []).push({ q: x.q, a: x.a ?? '', tag: x.tag, difficulty: x.difficulty }); }
    return out;
  }, [items]);

  return {
    items, roles, bank, ready,
    save: (item: BankItem) => setDoc((d) => ({ items: [item, ...(d?.items ?? []).filter((x) => x.id !== item.id)] })),
    remove: (id: string) => setDoc((d) => ({ items: (d?.items ?? []).filter((x) => x.id !== id) })),
    importMany: (list: BankItem[]) => setDoc((d) => ({ items: [...list, ...(d?.items ?? []).filter((x) => !list.some((n) => n.id === x.id))] })),
  };
}
