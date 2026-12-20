import { query } from '@/lib/server/db';
import { fail, json, readJson, withUser } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

const PROFILE_ROW = `SELECT id, email, full_name, role, requested_role,
  profile->>'phone' AS phone, profile->>'college' AS college, profile->>'roll_number' AS roll_number,
  (profile->>'cgpa')::numeric AS cgpa, created_at FROM users WHERE id = $1`;

/** The signed-in user's profile. */
export function GET() {
  return withUser(async ({ session }) => json({ data: (await query(PROFILE_ROW, [session.uid]))[0] ?? null }));
}

type Patch = { full_name?: string; phone?: string | null; college?: string | null; roll_number?: string | null; cgpa?: number | null };
const text = (v: unknown, max: number) => (v === null || v === undefined ? null : typeof v === 'string' ? v.trim().slice(0, max) || null : undefined);

/** Update your own name and student details. Email and role are not editable here. */
export async function PATCH(request: Request) {
  const b = await readJson<Patch>(request);
  if (!b) { return fail('Send the fields to change.', 400); }
  const cgpa = b.cgpa === null || b.cgpa === undefined ? null : Number(b.cgpa);
  if (cgpa !== null && !(cgpa >= 0 && cgpa <= 10)) { return fail('CGPA must be a number from 0 to 10.', 400); }
  const fields = { phone: text(b.phone, 30), college: text(b.college, 160), roll_number: text(b.roll_number, 40) };
  if (Object.values(fields).some((v) => v === undefined)) { return fail('Text fields must be strings.', 400); }
  return withUser(async ({ session }) => {
    await query(
      `UPDATE users SET full_name = COALESCE(NULLIF($2, ''), full_name),
              profile = profile || jsonb_strip_nulls(jsonb_build_object('phone', $3::text, 'college', $4::text, 'roll_number', $5::text, 'cgpa', $6::numeric))
                        - (CASE WHEN $3::text IS NULL THEN 'phone' ELSE '' END)
                        - (CASE WHEN $4::text IS NULL THEN 'college' ELSE '' END)
                        - (CASE WHEN $5::text IS NULL THEN 'roll_number' ELSE '' END)
                        - (CASE WHEN $6::numeric IS NULL THEN 'cgpa' ELSE '' END),
              updated_at = now()
        WHERE id = $1`,
      [session.uid, typeof b.full_name === 'string' ? b.full_name.trim().slice(0, 120) : '', fields.phone, fields.college, fields.roll_number, cgpa],
    );
    return json({ data: (await query(PROFILE_ROW, [session.uid]))[0] ?? null });
  });
}
