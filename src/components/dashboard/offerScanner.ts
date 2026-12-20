/**
 * Rule-based offer letter scanner. Runs entirely in the browser: it looks for clauses that
 * commonly hurt freshers (bonds, training-cost recovery, held certificates, non-competes) and
 * pulls out the pay figures it can find. It is a checklist, not legal advice.
 */

export type Severity = 'high' | 'medium' | 'low';
export type Clause = { kind: string; severity: Severity; excerpt: string; advice: string };
export type ScannedOffer = {
  base: string;
  bonus: string;
  stocks: string;
  totalCtc: string;
  /** Total CTC (or base pay when CTC is missing) in lakhs per year, for comparing offers. */
  ctcLpa: number | null;
  bond: string;
  respondBy: string;
  clauses: Clause[];
};

const PENALTY: Record<Severity, number> = { high: 18, medium: 10, low: 4 };

/** 100 minus a penalty per clause, floored at 0. */
export const fairnessScore = (clauses: Clause[]) => Math.max(0, 100 - clauses.reduce((sum, c) => sum + PENALTY[c.severity], 0));

type Rule = { kind: string; severity: Severity | ((m: RegExpMatchArray) => Severity); re: RegExp; advice: string };

const RULES: Rule[] = [
  {
    kind: 'Service bond',
    severity: 'high',
    re: /[^.]*\b(service (bond|agreement)|bond (period|amount)|minimum (service|employment) period|lock-?in period)\b[^.]*\./i,
    advice: 'Ask HR for the exact bond amount, whether it reduces month by month, and what happens if the company lets you go first.',
  },
  {
    kind: 'Training cost recovery',
    severity: 'high',
    re: /[^.]*\btraining (cost|costs|fee|fees|expenses?)\b[^.]*\b(recover|recovered|deduct|deducted|repay|reimburse|liable)\b[^.]*\./i,
    advice: 'Training-cost recovery is often a bond under another name. Ask for the amount in writing and how it is calculated.',
  },
  {
    kind: 'Original documents held',
    severity: 'high',
    re: /[^.]*\boriginal (certificates?|documents?|mark ?sheets?|degree)\b[^.]*\b(retain|retained|deposit|deposited|submit|submitted|held|kept)\b[^.]*\./i,
    advice: 'Companies should verify originals and return them. Do not hand over original certificates to be kept.',
  },
  {
    kind: 'Bonus clawback',
    severity: 'medium',
    re: /[^.]*\b(claw ?back|repay|refund|return)\b[^.]*\b(joining|signing|sign-on|relocation)\b[^.]*\./i,
    advice: 'Check how long you must stay to keep the joining or relocation bonus, and whether the repayment is pro-rated.',
  },
  {
    kind: 'Non-compete',
    severity: 'medium',
    re: /[^.]*\b(non-?compete|shall not (join|work for|be employed)|competitor)\b[^.]*\./i,
    advice: 'Broad non-competes are usually unenforceable in India after you leave, but ask HR to narrow the scope and duration.',
  },
  {
    kind: 'Notice period',
    severity: (m) => ((/month/i.test(m[2]) ? Number(m[1]) * 30 : Number(m[1])) > 60 ? 'medium' : 'low'),
    // Matches "notice period of 90 days" and "notice period of three (3) months".
    re: /[^.]*\bnotice period\b[^.]*?(\d+)\)?\s*(days?|months?)[^.]*\./i,
    advice: 'Long notice periods make switching jobs slower. Ask whether the notice can be bought out.',
  },
  {
    kind: 'Probation',
    severity: (m) => (Number(m[1]) > 6 ? 'medium' : 'low'),
    re: /[^.]*\bprobation(?:ary)? period\b[^.]*?(\d+)\)?\s*months?[^.]*\./i,
    advice: 'Confirm what changes after probation (notice period, benefits) and how confirmation is decided.',
  },
  {
    kind: 'Variable pay',
    severity: 'low',
    re: /[^.]*\b(variable pay|performance[- ]linked|performance bonus|variable component)\b[^.]*\./i,
    advice: 'Part of the CTC is not guaranteed. Ask what was actually paid out last year.',
  },
  {
    kind: 'Transfer anywhere',
    severity: 'low',
    re: /[^.]*\b(transfer(red)? to any|any (of the company'?s )?(location|office|branch)|anywhere in india)\b[^.]*\./i,
    advice: 'Ask which city you will join in and whether relocation is supported.',
  },
];

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

/** Turn "₹12,50,000", "12.5 LPA" or "12.5 lakhs" into rupees per year. */
function toRupees(num: string, unit: string | undefined): number | null {
  const n = Number(num.replace(/,/g, ''));
  if (!Number.isFinite(n) || n <= 0) {return null;}
  if (unit && /lpa|lakh|lac|l\b/i.test(unit)) {return n * 100_000;}
  if (unit && /cr/i.test(unit)) {return n * 10_000_000;}
  return n;
}

const fmtLpa = (rupees: number) => `₹${(rupees / 100_000).toFixed(rupees % 100_000 === 0 ? 0 : 1)} LPA`;
const fmtRupees = (rupees: number) => `₹${rupees.toLocaleString('en-IN')}`;

const MONEY = String.raw`(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)\s*(lpa|lakhs?|lacs?|l\b|crores?|cr)?`;

function findAmount(text: string, label: RegExp): number | null {
  const re = new RegExp(`(?:${label.source})[^₹\\d\\n]{0,40}${MONEY}`, 'i');
  const m = text.match(re);
  return m ? toRupees(m[1], m[2]) : null;
}

export function scanOfferText(raw: string): ScannedOffer {
  const text = raw.replace(/\r/g, '');
  const clauses: Clause[] = [];
  for (const rule of RULES) {
    const m = text.match(rule.re);
    if (!m) {continue;}
    const severity = typeof rule.severity === 'function' ? rule.severity(m) : rule.severity;
    clauses.push({ kind: rule.kind, severity, excerpt: clean(m[0]).slice(0, 280), advice: rule.advice });
  }

  const ctc = findAmount(text, /\b(?:total )?(?:ctc|cost to (?:the )?company|annual compensation|gross annual)/);
  const base = findAmount(text, /\b(?:base|fixed|basic) (?:salary|pay|compensation)/);
  const bonus = findAmount(text, /\b(?:joining|signing|sign-on) bonus/);
  const stocks = findAmount(text, /\b(?:esops?|rsus?|stock (?:grant|options?)|equity)/);
  const bondAmount = findAmount(text, /\b(?:bond|liquidated damages|penalty)/);
  const bondTerm = text.match(/\b(?:bond|service agreement|minimum (?:service|employment) period|lock-?in)[^.]{0,80}?\b(\d+)\s*(years?|months?)/i);
  const respond = text.match(/\b(?:accept|acceptance|sign)[^.]{0,80}?\b(?:within|in)\s+(\d+)\s*(days?|working days?)/i);

  const hasBond = clauses.some((c) => c.kind === 'Service bond' || c.kind === 'Training cost recovery');
  const bond = hasBond
    ? [bondTerm ? `${bondTerm[1]} ${bondTerm[2]}` : 'Bond clause found', bondAmount ? `(${fmtRupees(bondAmount)} penalty)` : ''].filter(Boolean).join(' ')
    : 'No bond found';

  return {
    base: base ? fmtRupees(base) : 'Not stated',
    bonus: bonus ? fmtRupees(bonus) : 'Not stated',
    stocks: stocks ? fmtRupees(stocks) : 'Nil',
    totalCtc: ctc ? fmtLpa(ctc) : base ? fmtLpa(base) : 'Not stated',
    ctcLpa: ctc ? ctc / 100_000 : base ? base / 100_000 : null,
    bond,
    respondBy: respond ? `${respond[1]} ${respond[2]} to respond` : 'No deadline stated',
    clauses,
  };
}
