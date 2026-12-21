import { dbReady, query } from '@/lib/server/db';
import crypto from 'node:crypto';

export type SubmissionKind = 'contact' | 'newsletter' | 'comment';
export type SubmissionStatus = 'new' | 'in_review' | 'resolved';

export interface ContactSubmissionRecord {
  id: string;
  kind: SubmissionKind;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: SubmissionStatus;
  adminNote: string;
  createdAt: string;
}

// In-memory store shared across requests within the same Node process (used when DATABASE_URL is absent)
const globalStore = globalThis as typeof globalThis & {
  __syllabusContactSubmissions?: ContactSubmissionRecord[];
};

function memoryList(): ContactSubmissionRecord[] {
  if (!globalStore.__syllabusContactSubmissions) {
    globalStore.__syllabusContactSubmissions = [];
  }
  return globalStore.__syllabusContactSubmissions;
}

let tableEnsured = false;

async function ensureExtraColumns(): Promise<void> {
  if (tableEnsured) { return; }
  tableEnsured = true;
  try {
    await query(
      `CREATE TABLE IF NOT EXISTS contact_submissions (
        id bigserial PRIMARY KEY,
        kind text NOT NULL DEFAULT 'contact' CHECK (kind IN ('contact','newsletter','comment')),
        name text NOT NULL DEFAULT '',
        email text NOT NULL,
        phone text NOT NULL DEFAULT '',
        subject text NOT NULL DEFAULT '',
        message text NOT NULL DEFAULT '',
        status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_review','resolved')),
        admin_note text NOT NULL DEFAULT '',
        created_at timestamptz NOT NULL DEFAULT now()
      )`
    );
    await query(`ALTER TABLE contact_submissions ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'new'`);
    await query(`ALTER TABLE contact_submissions ADD COLUMN IF NOT EXISTS admin_note TEXT DEFAULT ''`);
  } catch {
    // Allow fallback behavior on older schemas without crashing
  }
}

export async function createSubmission(input: {
  kind: SubmissionKind;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<{ record: ContactSubmissionRecord; backend: 'postgres' | 'memory' }> {
  if (await dbReady()) {
    await ensureExtraColumns();
    const rows = await query<{
      id: string;
      kind: SubmissionKind;
      name: string | null;
      email: string;
      phone: string | null;
      subject: string | null;
      message: string | null;
      status: SubmissionStatus | null;
      admin_note: string | null;
      created_at: string;
    }>(
      `INSERT INTO contact_submissions (kind, name, email, phone, subject, message, status, admin_note)
       VALUES ($1, $2, $3, $4, $5, $6, 'new', '')
       RETURNING id, kind, name, email, phone, subject, message, status, admin_note, created_at`,
      [input.kind, input.name, input.email, input.phone, input.subject, input.message]
    );
    const r = rows[0];
    return {
      backend: 'postgres',
      record: {
        id: r.id,
        kind: r.kind,
        name: r.name ?? '',
        email: r.email,
        phone: r.phone ?? '',
        subject: r.subject ?? '',
        message: r.message ?? '',
        status: r.status ?? 'new',
        adminNote: r.admin_note ?? '',
        createdAt: new Date(r.created_at).toISOString(),
      },
    };
  }

  const record: ContactSubmissionRecord = {
    id: crypto.randomUUID(),
    kind: input.kind,
    name: input.name,
    email: input.email,
    phone: input.phone,
    subject: input.subject,
    message: input.message,
    status: 'new',
    adminNote: '',
    createdAt: new Date().toISOString(),
  };
  const list = memoryList();
  list.unshift(record);
  if (list.length > 500) { list.length = 500; }
  return { backend: 'memory', record };
}

export async function listSubmissions(opts?: {
  kind?: string;
  status?: string;
  search?: string;
}): Promise<{ items: ContactSubmissionRecord[]; backend: 'postgres' | 'memory' }> {
  const kind = opts?.kind && opts.kind !== 'all' ? opts.kind : null;
  const status = opts?.status && opts.status !== 'all' ? opts.status : null;
  const q = opts?.search?.trim().toLowerCase() || '';

  if (await dbReady()) {
    await ensureExtraColumns();
    const rows = await query<{
      id: string;
      kind: SubmissionKind;
      name: string | null;
      email: string;
      phone: string | null;
      subject: string | null;
      message: string | null;
      status: SubmissionStatus | null;
      admin_note: string | null;
      created_at: string;
    }>(
      `SELECT id, kind, name, email, phone, subject, message, status, admin_note, created_at
       FROM contact_submissions
       ORDER BY created_at DESC
       LIMIT 300`
    );
    const items = rows
      .map((r) => ({
        id: r.id,
        kind: r.kind,
        name: r.name ?? '',
        email: r.email,
        phone: r.phone ?? '',
        subject: r.subject ?? '',
        message: r.message ?? '',
        status: (r.status ?? 'new') as SubmissionStatus,
        adminNote: r.admin_note ?? '',
        createdAt: new Date(r.created_at).toISOString(),
      }))
      .filter((item) => {
        if (kind && item.kind !== kind) { return false; }
        if (status && item.status !== status) { return false; }
        if (q && !`${item.name} ${item.email} ${item.subject} ${item.message}`.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      });
    return { items, backend: 'postgres' };
  }

  const items = memoryList().filter((item) => {
    if (kind && item.kind !== kind) { return false; }
    if (status && item.status !== status) { return false; }
    if (q && !`${item.name} ${item.email} ${item.subject} ${item.message}`.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });
  return { items, backend: 'memory' };
}

export async function updateSubmission(
  id: string,
  patch: { status?: SubmissionStatus; adminNote?: string }
): Promise<ContactSubmissionRecord | null> {
  if (await dbReady()) {
    await ensureExtraColumns();
    const rows = await query<{
      id: string;
      kind: SubmissionKind;
      name: string | null;
      email: string;
      phone: string | null;
      subject: string | null;
      message: string | null;
      status: SubmissionStatus | null;
      admin_note: string | null;
      created_at: string;
    }>(
      `UPDATE contact_submissions
       SET status = COALESCE($2, status),
           admin_note = COALESCE($3, admin_note)
       WHERE id = $1
       RETURNING id, kind, name, email, phone, subject, message, status, admin_note, created_at`,
      [id, patch.status ?? null, typeof patch.adminNote === 'string' ? patch.adminNote.slice(0, 1000) : null]
    );
    const r = rows[0];
    if (!r) { return null; }
    return {
      id: r.id,
      kind: r.kind,
      name: r.name ?? '',
      email: r.email,
      phone: r.phone ?? '',
      subject: r.subject ?? '',
      message: r.message ?? '',
      status: r.status ?? 'new',
      adminNote: r.admin_note ?? '',
      createdAt: new Date(r.created_at).toISOString(),
    };
  }

  const found = memoryList().find((r) => r.id === id);
  if (!found) { return null; }
  if (patch.status) { found.status = patch.status; }
  if (typeof patch.adminNote === 'string') { found.adminNote = patch.adminNote.slice(0, 1000); }
  return found;
}

export async function deleteSubmission(id: string): Promise<boolean> {
  if (await dbReady()) {
    await ensureExtraColumns();
    const rows = await query<{ id: string }>(`DELETE FROM contact_submissions WHERE id = $1 RETURNING id`, [id]);
    return rows.length > 0;
  }
  const list = memoryList();
  const idx = list.findIndex((r) => r.id === id);
  if (idx < 0) { return false; }
  list.splice(idx, 1);
  return true;
}
