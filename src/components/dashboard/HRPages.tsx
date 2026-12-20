'use client';
import { BadgeCheck, Check, ChevronDown, ChevronUp, Lock, ShieldAlert, ShieldCheck, Video, X } from 'lucide-react';
import { useState } from 'react';
import {
  CHEAT_RULES,
  POLICY_MULTIPLIER,
  computeIntegrityScore,
  verifyEventChain,
  type PolicyMode,
  type ProctorEvent,
} from '@/lib/proctorEngine';
import { Avatar, Btn, Card, CardHeader, PageHeader, Pill, Table, Td, cx } from './ui';
import { Empty, Field, Kanban, Modal, Select, Toolbar, inputCls, useStored, type KItem } from './pageKit';
import VideoCallRoom from './VideoCallRoom';

/* ───────── Hiring pipeline ───────── */
const COLS = [{ id: 'screen', label: 'Screening', tone: 'gray' as const }, { id: 'hr', label: 'HR interview', tone: 'cyan' as const }, { id: 'offer', label: 'Offer sent', tone: 'yellow' as const }, { id: 'accepted', label: 'Accepted', tone: 'green' as const }];
const SEED: KItem[] = [
  { id: 'p1', col: 'screen', title: 'Ananya Deshmukh', sub: 'IIT Delhi · SWE Backend', tag: '28 LPA' }, { id: 'p2', col: 'hr', title: 'Karthik Raja', sub: 'NIT Trichy · Cloud Platform', tag: '22 LPA' },
  { id: 'p3', col: 'offer', title: 'Tanvi Saxena', sub: 'BITS Pilani · Frontend', tag: '24 LPA' }, { id: 'p4', col: 'accepted', title: 'Ishaan Rao', sub: 'VIT Vellore · SWE 1', tag: '18 LPA' }, { id: 'p5', col: 'screen', title: 'Diya Menon', sub: 'NIT Calicut · Data Engineer', tag: '20 LPA' },
];
export function HiringPipeline() {
  const [items, setItems] = useStored<KItem[]>('syllabus-hr-pipeline', SEED);
  return (
    <div className="space-y-6">
      <PageHeader title="Hiring pipeline" sub="Every campus candidate from screening to accepted offer." />
      <Kanban columns={COLS} items={items} onMove={(id, col) => setItems((a) => a.map((i) => (i.id === id ? { ...i, col } : i)))} />
    </div>
  );
}

/* ───────── Proctored HR interviews ───────── */
type Iv = {
  id: string;
  name: string;
  round: string;
  when: string;
  integrity: number;
  flags: string[];
  decision: 'Pending' | 'Advance' | 'Hold' | 'Reject';
  policy?: PolicyMode;
  events?: ProctorEvent[];
  answer?: string;
  reviewerNote?: string;
};
const IV: Iv[] = [
  { id: 'v1', name: 'Ananya Deshmukh', round: 'HR round 1', when: 'Today 10:30', integrity: 98, flags: [], decision: 'Pending' },
  { id: 'v2', name: 'Karthik Raja', round: 'HR round 2', when: 'Today 14:00', integrity: 82, flags: ['Tab switched twice', 'Face left frame 6s'], decision: 'Pending' },
  { id: 'v3', name: 'Tanvi Saxena', round: 'HR round 1', when: 'Tomorrow 11:00', integrity: 95, flags: ['Paste detected once'], decision: 'Pending' },
  { id: 'v4', name: 'Diya Menon', round: 'HR round 1', when: 'Yesterday', integrity: 64, flags: ['Virtual camera suspected', 'Multiple faces seen'], decision: 'Hold' },
];
const MATRIX_RULES = Object.values(CHEAT_RULES).filter((r) => r.severity !== 'info');

export function Interviews() {
  const [rows, setRows] = useStored<Iv[]>('syllabus-hr-interviews', IV);
  const [q, setQ] = useState('');
  const [d, setD] = useState('All');
  const [policy, setPolicy] = useState<PolicyMode>('strict');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showMatrix, setShowMatrix] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [chainStatus, setChainStatus] = useState<Record<string, 'ok' | 'tampered' | 'none'>>({});

  const list = rows.filter((r) => (d === 'All' || r.decision === d) && r.name.toLowerCase().includes(q.toLowerCase()));
  const tone = { Pending: 'gray', Advance: 'green', Hold: 'yellow', Reject: 'red' } as const;

  const avgIntegrity = rows.length ? Math.round(rows.reduce((s, r) => s + r.integrity, 0) / rows.length) : 0;
  const highRiskCount = rows.filter((r) => r.integrity < POLICY_MULTIPLIER[policy].warnFloor).length;
  const chainedCount = rows.filter((r) => r.events && r.events.length > 0).length;

  const verifyChain = async (r: Iv) => {
    if (!r.events?.length) {
      setChainStatus((s) => ({ ...s, [r.id]: 'none' }));
      return;
    }
    const res = await verifyEventChain(r.events);
    setChainStatus((s) => ({ ...s, [r.id]: res.valid ? 'ok' : 'tampered' }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="HR interviews"
        sub="Proctoring signals are evidence for a human reviewer, not proof. Review SHA-256 hash-chained logs, add notes, and decide."
        actions={
          <div className="flex flex-wrap gap-2">
            <Btn variant="outline" size="sm" onClick={() => setShowMatrix((v) => !v)}>
              <ShieldCheck className="size-4" /> {showMatrix ? 'Hide' : 'Show'} anti-cheat matrix
            </Btn>
            <Btn variant="outline" size="sm" href="/dashboard/student/interviews">
              Test student room
            </Btn>
            <Btn variant="primary" size="sm" onClick={() => setVideoOpen(true)}>
              <Video className="size-4" /> Start Video Call
            </Btn>
          </div>
        }
      />

      {/* Security Summary & Policy Selector */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4">
          <p className="text-tagline-3 text-secondary/60">Total candidates</p>
          <p className="text-heading-5 mt-1 font-semibold text-secondary">{rows.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-tagline-3 text-secondary/60">Average integrity</p>
          <p className="text-heading-5 mt-1 font-semibold text-secondary">{avgIntegrity}/100</p>
        </Card>
        <Card className="p-4">
          <p className="text-tagline-3 text-secondary/60">Below {POLICY_MULTIPLIER[policy].label} floor ({POLICY_MULTIPLIER[policy].warnFloor})</p>
          <p className={cx('text-heading-5 mt-1 font-semibold', highRiskCount > 0 ? 'text-red-600' : 'text-emerald-600')}>{highRiskCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-tagline-3 text-secondary/60">SHA-256 chained logs</p>
          <p className="text-heading-5 mt-1 font-semibold text-blue-700">{chainedCount}</p>
        </Card>
      </div>

      {showMatrix && (
        <Card>
          <CardHeader title="Monitored cheating vectors & mitigations" sub={`${MATRIX_RULES.length} active browser-level signals evaluated under ${POLICY_MULTIPLIER[policy].label} policy.`} />
          <div className="grid gap-2.5 md:grid-cols-2">
            {MATRIX_RULES.map((rule) => (
              <div key={rule.type} className="rounded-2xl border border-stroke-4 bg-[#f8fafc] p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-tagline-2 font-semibold text-secondary">{rule.label}</p>
                  <Pill tone={rule.severity === 'critical' || rule.severity === 'high' ? 'red' : rule.severity === 'medium' ? 'yellow' : 'cyan'}>
                    -{Math.round(rule.penalty * POLICY_MULTIPLIER[policy].mult)} pts
                  </Pill>
                </div>
                <p className="mt-1 text-xs text-secondary/70">{rule.description}</p>
                <p className="mt-1 text-xs text-blue-700">{rule.mitigation}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Toolbar q={q} setQ={setQ} placeholder="Search candidates">
        <Select label="Decision" value={d} onChange={setD} options={['All', 'Pending', 'Advance', 'Hold', 'Reject']} />
        <Select
          label="Policy"
          value={policy}
          onChange={(v) => setPolicy(v as PolicyMode)}
          options={['standard', 'strict', 'high-stakes']}
        />
      </Toolbar>

      {list.length === 0 ? <Empty title="No interviews" /> : (
        <div className="space-y-3">{list.map((r) => {
          const liveScore = r.events?.length ? computeIntegrityScore(r.events, policy).score : r.integrity;
          const isOpen = expanded === r.id;
          const cs = chainStatus[r.id];
          return (
            <Card key={r.id} pad={false} className="p-4">
              <div className="flex flex-wrap items-center gap-4">
                <Avatar name={r.name} />
                <div className="min-w-[160px] flex-1 leading-tight">
                  <p className="text-tagline-1 text-secondary font-medium">{r.name}</p>
                  <p className="text-tagline-3">{r.round} · {r.when}</p>
                </div>
                <Pill tone={liveScore >= POLICY_MULTIPLIER[policy].passFloor ? 'green' : liveScore >= POLICY_MULTIPLIER[policy].warnFloor ? 'yellow' : 'red'}>
                  <ShieldCheck className="size-3" /> Integrity {liveScore}
                </Pill>
                {r.events?.length ? <Pill tone="cyan"><Lock className="size-3" /> {r.events.length} chained</Pill> : null}
                <Pill tone={tone[r.decision]}>{r.decision}</Pill>
                <Btn variant="ghost" size="sm" onClick={() => setExpanded(isOpen ? null : r.id)}>
                  {isOpen ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />} Evidence
                </Btn>
              </div>

              {r.flags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {r.flags.map((f) => <Pill key={f} tone="yellow"><ShieldAlert className="size-3" /> {f}</Pill>)}
                </div>
              )}

              {isOpen && (
                <div className="mt-4 space-y-3 rounded-2xl border border-stroke-4 bg-[#f8fafc] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-secondary">Tamper-Evident Evidence Log</p>
                    <div className="flex items-center gap-2">
                      {cs === 'ok' && <Pill tone="green"><BadgeCheck className="size-3" /> SHA-256 Chain Valid</Pill>}
                      {cs === 'tampered' && <Pill tone="red"><ShieldAlert className="size-3" /> Chain Tampered!</Pill>}
                      {cs === 'none' && <Pill tone="gray">Legacy sample (no hash log)</Pill>}
                      <Btn variant="outline" size="sm" onClick={() => verifyChain(r)}>
                        <Lock className="size-3.5" /> Verify SHA-256 Chain
                      </Btn>
                    </div>
                  </div>

                  {r.events?.length ? (
                    <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
                      {r.events.map((e) => (
                        <div key={e.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3 py-1.5 text-xs">
                          <span className="font-medium text-secondary">{e.label}</span>
                          <span className="text-secondary/65">{e.detail}</span>
                          <span className="font-mono text-[10px] text-secondary/50">{e.hash.slice(0, 10)}…</span>
                          <Pill tone={e.severity === 'info' ? 'gray' : e.severity === 'low' ? 'cyan' : e.severity === 'medium' ? 'yellow' : 'red'}>
                            {e.penalty ? `-${e.penalty}` : 'ok'}
                          </Pill>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-secondary/65">
                      Run a live session from <strong>Student Dashboard → Interviews → Start Proctored Session</strong> to inspect a live hash-chained timeline here.
                    </p>
                  )}

                  {r.answer && (
                    <div className="rounded-xl border border-stroke-4 bg-white p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-secondary/60">Submitted Response</p>
                      <p className="mt-1 text-xs leading-relaxed text-secondary/85">{r.answer}</p>
                    </div>
                  )}

                  <Field label="Human reviewer note" hint="Explain why this candidate was advanced, held, or rejected.">
                    <input
                      value={r.reviewerNote ?? ''}
                      onChange={(e) => setRows((a) => a.map((y) => (y.id === r.id ? { ...y, reviewerNote: e.target.value } : y)))}
                      className={inputCls}
                      placeholder="e.g., Candidate confirmed single monitor and explained pause clearly."
                    />
                  </Field>
                </div>
              )}

              <div className="mt-4 flex gap-2">
                {(['Advance', 'Hold', 'Reject'] as const).map((x) => (
                  <Btn key={x} variant={r.decision === x ? 'primary' : 'ghost'} onClick={() => setRows((a) => a.map((y) => (y.id === r.id ? { ...y, decision: x } : y)))}>
                    {x}
                  </Btn>
                ))}
              </div>
            </Card>
          );
        })}</div>
      )}

      {videoOpen && (
        <Modal title="Live HR Video Interview (WebRTC)" onClose={() => setVideoOpen(false)} wide>
          <VideoCallRoom defaultName="HR Interviewer" role="hr" onClose={() => setVideoOpen(false)} />
        </Modal>
      )}
    </div>
  );
}

/* ───────── Offer approvals ───────── */
type Offer = { id: string; name: string; role: string; ctc: string; stage: string; status: 'Awaiting approval' | 'Approved' | 'Rejected' };
const OFFERS: Offer[] = [{ id: 'o1', name: 'Ishaan Rao', role: 'SWE 1', ctc: '18 LPA', stage: 'Finance review', status: 'Awaiting approval' }, { id: 'o2', name: 'Diya Menon', role: 'Data Engineer', ctc: '20 LPA', stage: 'HRBP review', status: 'Awaiting approval' }, { id: 'o3', name: 'Aman Jain', role: 'QA Automation', ctc: '12 LPA', stage: 'Ready to release', status: 'Approved' }];
export function Offers() {
  const [rows, setRows] = useStored<Offer[]>('syllabus-hr-offers', OFFERS);
  const tone = { 'Awaiting approval': 'yellow', Approved: 'green', Rejected: 'red' } as const;
  return (
    <div className="space-y-6">
      <PageHeader title="Offer approvals" sub="Approve or reject offers before they are released to candidates." />
      <Card><Table head={['Candidate', 'Role', 'CTC', 'Stage', 'Status', '']}>{rows.map((o) => (
        <tr key={o.id}><Td><span className="flex items-center gap-3"><Avatar name={o.name} size="sm" /><span className="font-medium">{o.name}</span></span></Td><Td>{o.role}</Td><Td>{o.ctc}</Td><Td>{o.stage}</Td><Td><Pill tone={tone[o.status]}>{o.status}</Pill></Td>
          <Td><span className="flex gap-2"><Btn variant="ghost" className="!px-3" onClick={() => setRows((a) => a.map((x) => (x.id === o.id ? { ...x, status: 'Approved', stage: 'Ready to release' } : x)))}><Check className="size-4" /></Btn><Btn variant="ghost" className="!px-3" onClick={() => setRows((a) => a.map((x) => (x.id === o.id ? { ...x, status: 'Rejected' } : x)))}><X className="size-4" /></Btn></span></Td></tr>))}</Table></Card>
    </div>
  );
}

/* ───────── Offer integrity: real SHA-256 check ───────── */
async function sha256(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const SEALED = ['SYL-OFFER-22CS0142-GOOGLE-34LPA', 'SYL-OFFER-22CS0188-MSFT-26LPA', 'SYL-OFFER-22EC0207-AMZN-30LPA'];
export function OfferIntegrity() {
  const [code, setCode] = useState('');
  const [hash, setHash] = useState('');
  const [sealed, setSealed] = useState<{ code: string; hash: string }[] | null>(null);
  const [result, setResult] = useState<'idle' | 'ok' | 'no'>('idle');
  const load = async () => (sealed ?? (await Promise.all(SEALED.map(async (c) => ({ code: c, hash: await sha256(c) })))));
  const verify = async () => {
    const list = await load();
    setSealed(list);
    const h = await sha256(code.trim());
    setHash(h);
    setResult(list.some((s) => s.hash === h) ? 'ok' : 'no');
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Offer integrity" sub="Each released offer is sealed with a SHA-256 fingerprint. Paste an offer code to check it against the sealed list." />
      <Card><Field label="Offer code" hint="Try SYL-OFFER-22CS0142-GOOGLE-34LPA"><input value={code} onChange={(e) => { setCode(e.target.value); setResult('idle'); }} className={inputCls} placeholder="SYL-OFFER-..." /></Field>
        <Btn className={cx('mt-4', code.trim() ? '' : 'pointer-events-none opacity-40')} onClick={verify}><BadgeCheck className="size-4" /> Verify offer</Btn>
        {result !== 'idle' && <div className={cx('mt-5 rounded-2xl p-4', result === 'ok' ? 'bg-ns-green-light' : 'bg-[#ffe4dc]')}><p className="text-tagline-1 !text-secondary font-medium">{result === 'ok' ? 'Verified: this offer is genuine and unchanged.' : 'Not found: this code does not match any sealed offer.'}</p><p className="text-tagline-3 mt-2 break-all font-mono">SHA-256: {hash}</p></div>}</Card>
      <Card><CardHeader title="Sealed offers" sub="Fingerprints published by Syllabus when an offer was released." />
        {sealed ? <ul className="space-y-2">{sealed.map((s) => <li key={s.code} className="bg-background-2 rounded-2xl p-3"><p className="text-tagline-2 text-secondary font-medium">{s.code}</p><p className="text-[11px] break-all font-mono">{s.hash.slice(0, 32)}...</p></li>)}</ul> : <Btn variant="ghost" onClick={async () => setSealed(await load())}>Show sealed list</Btn>}</Card>
    </div>
  );
}

const MAP: Record<string, () => React.JSX.Element> = { pipeline: HiringPipeline, interviews: Interviews, offers: Offers, 'offer-integrity': OfferIntegrity };
export default function HRPages({ slug }: { slug: string }) {
  const C = MAP[slug];
  return C ? <C /> : null;
}
