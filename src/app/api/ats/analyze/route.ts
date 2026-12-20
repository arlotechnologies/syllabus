import { analyzeResumeText, type CareerProfileId } from '@/lib/atsStudio';
import { parseResumeToFields } from '@/lib/resumeAutoFill';
import { createRateLimiter } from '@/lib/server/ai';
import { fail, json } from '@/lib/server/http';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const limited = createRateLimiter(20);
const MAX_BYTES = 10 * 1024 * 1024;

/** Extract plain readable strings from uploaded text files or uncompressed PDF/text streams. */
async function extractText(file: File): Promise<{ ok: true; text: string } | { ok: false; error: string }> {
  const name = file.name.toLowerCase();
  if (file.size > MAX_BYTES) {
    return { ok: false, error: 'File exceeds the 10 MB limit.' };
  }
  if (name.endsWith('.txt') || name.endsWith('.md')) {
    return { ok: true, text: (await file.text()).slice(0, 60_000) };
  }
  const buf = Buffer.from(await file.arrayBuffer());
  // Extract readable ASCII runs safely without fabricating content
  const decoded = buf.toString('latin1');
  const runs = decoded.match(/[A-Za-z0-9@._,+\-/:;()#'" \n]{6,}/g) ?? [];
  const cleaned = runs
    .map((s) => s.trim())
    .filter((s) => !/^(obj|endobj|stream|endstream|xref|trailer|startxref|Font|MediaBox|FlateDecode)$/i.test(s))
    .join('\n')
    .slice(0, 60_000);

  if (cleaned.split(/\s+/).filter(Boolean).length < 30) {
    return {
      ok: false,
      error: 'Could not reliably extract text from this binary file (it may be scanned or compressed). Please upload a .txt export or paste your resume text below for an accurate deterministic analysis.',
    };
  }
  return { ok: true, text: cleaned };
}

export async function POST(request: Request) {
  if (limited(request)) { return fail('Too many analyses. Wait a minute and try again.', 429); }
  const contentType = request.headers.get('content-type') ?? '';

  try {
    let text = '';
    let fileName = 'Pasted Resume';
    let jobDescription = '';
    let careerProfile: CareerProfileId = 'fresher';

    if (contentType.includes('multipart/form-data')) {
      const fd = await request.formData();
      const file = fd.get('file');
      const pasted = String(fd.get('resumeText') ?? '').trim();
      jobDescription = String(fd.get('jobDescription') ?? '').slice(0, 12_000);
      careerProfile = (String(fd.get('careerProfile') ?? 'fresher') as CareerProfileId) || 'fresher';

      if (pasted.length >= 20) {
        text = pasted.slice(0, 60_000);
        fileName = file instanceof File && file.name ? file.name : 'Pasted Resume';
      } else if (file instanceof File && file.size > 0) {
        fileName = file.name;
        const ext = await extractText(file);
        if (!ext.ok) { return fail(ext.error, 422); }
        text = ext.text;
      } else {
        return fail('Upload a resume file or paste your resume text.', 400);
      }
    } else {
      const b = (await request.json().catch(() => null)) as {
        resumeText?: string;
        fileName?: string;
        jobDescription?: string;
        careerProfile?: CareerProfileId;
      } | null;
      if (!b?.resumeText || b.resumeText.trim().length < 20) {
        return fail('Paste at least 20 characters of resume text to analyze.', 400);
      }
      text = b.resumeText.slice(0, 60_000);
      fileName = (b.fileName ?? 'Pasted Resume').slice(0, 120);
      jobDescription = (b.jobDescription ?? '').slice(0, 12_000);
      careerProfile = b.careerProfile ?? 'fresher';
    }

    const report = analyzeResumeText({ text, fileName, careerProfile, jobDescription });
    const parsed = parseResumeToFields(text);
    return json({ success: true, report, parsed });
  } catch {
    return fail('Could not analyze the resume right now.', 500);
  }
}
