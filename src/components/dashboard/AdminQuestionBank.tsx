'use client';
import { Download, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PRACTICE_ROLES, QUESTION_BANK } from './practiceData';
import { BANK_KEY, type BankItem, type BankKind, type Difficulty, useQuestionBank, validateItem } from './questionBank';
import { Empty, Field, Modal, Select, Toolbar, downloadText, inputCls, uid } from './pageKit';
import { Btn, Card, PageHeader, Pill } from './ui';

const KINDS: { id: BankKind; label: string; hint: string }[] = [
  { id: 'mcq', label: 'Mock test question', hint: 'Multiple choice, scored instantly in Mock Tests and the Hiring Simulator.' },
  { id: 'interview', label: 'Mock interview question', hint: 'Open question graded by the keywords a good answer should mention.' },
  { id: 'qa', label: 'Interview prep Q&A', hint: 'A question with a model answer, shown in Interview Prep by subject.' },
];
const DIFFS: Difficulty[] = ['Easy', 'Medium', 'Hard'];
const blank = (kind: BankKind): BankItem => ({
  id: uid(), kind, subject: kind === 'qa' ? Object.keys(QUESTION_BANK)[0] : PRACTICE_ROLES[0].id, q: '', difficulty: 'Medium',
  options: ['', '', '', ''], answer: 0, why: '', keywords: [], a: '', tag: '', updatedAt: new Date().toISOString(),
});

function Editor({ item, onSave, onClose }: { item: BankItem; onSave: (i: BankItem) => void; onClose: () => void }) {
  const [d, setD] = useState<BankItem>(item);
  const [err, setErr] = useState('');
  const [kw, setKw] = useState((item.keywords ?? []).join(', '));
  const set = (p: Partial<BankItem>) => setD((x) => ({ ...x, ...p }));
  const subjects = d.kind === 'qa' ? Object.keys(QUESTION_BANK) : PRACTICE_ROLES.map((r) => r.id);
  const submit = () => {
    const next: BankItem = { ...d, q: d.q.trim(), keywords: kw.split(',').map((k) => k.trim().toLowerCase()).filter(Boolean), updatedAt: new Date().toISOString() };
    const problem = validateItem(next);
    if (problem) { setErr(problem); return; }
    onSave(next);
  };
  return (
    <Modal title={item.q ? 'Edit question' : 'Add question'} onClose={onClose} wide>
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Type"><select className={inputCls} value={d.kind} onChange={(e) => { const kind = e.target.value as BankKind; set({ kind, subject: kind === 'qa' ? Object.keys(QUESTION_BANK)[0] : PRACTICE_ROLES[0].id }); }}>{KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}</select></Field>
          <Field label={d.kind === 'qa' ? 'Subject' : 'Role'}><select className={inputCls} value={d.subject} onChange={(e) => set({ subject: e.target.value })}>{subjects.map((s) => <option key={s} value={s}>{s}</option>)}</select></Field>
          <Field label="Difficulty"><select className={inputCls} value={d.difficulty} onChange={(e) => set({ difficulty: e.target.value as Difficulty })}>{DIFFS.map((x) => <option key={x}>{x}</option>)}</select></Field>
        </div>
        <p className="text-tagline-3">{KINDS.find((k) => k.id === d.kind)?.hint}</p>
        <Field label="Question"><textarea rows={3} className={inputCls} value={d.q} onChange={(e) => set({ q: e.target.value })} /></Field>
        {d.kind === 'mcq' && (
          <div className="space-y-2">
            <p className="text-tagline-3 text-secondary font-medium">Options (select the correct one)</p>
            {(d.options ?? []).map((o, i) => (
              <label key={i} className="flex items-center gap-2">
                <input type="radio" name="correct" aria-label={`Option ${i + 1} is correct`} checked={d.answer === i} onChange={() => set({ answer: i })} />
                <input className={inputCls} placeholder={`Option ${i + 1}`} value={o} onChange={(e) => set({ options: (d.options ?? []).map((x, j) => (j === i ? e.target.value : x)) })} />
              </label>
            ))}
            <Field label="Explanation shown after answering"><input className={inputCls} value={d.why ?? ''} onChange={(e) => set({ why: e.target.value })} /></Field>
          </div>
        )}
        {d.kind === 'interview' && <Field label="Keywords a good answer mentions" hint="Comma separated, e.g. hash, bucket, collision"><input className={inputCls} value={kw} onChange={(e) => setKw(e.target.value)} /></Field>}
        {d.kind === 'qa' && (<>
          <Field label="Model answer"><textarea rows={4} className={inputCls} value={d.a ?? ''} onChange={(e) => set({ a: e.target.value })} /></Field>
        </>)}
        <Field label="Badge or company (optional)" hint="For example: Google 2026. Mock-test questions with a company name join that company's set under Mock tests."><input className={inputCls} value={d.tag ?? ''} onChange={(e) => set({ tag: e.target.value })} /></Field>
        {err && <p role="alert" className="text-tagline-2 rounded-xl bg-[#ffe4dc] px-3 py-2 !text-[#b3361a]">{err}</p>}
        <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={onClose}>Cancel</Btn><Btn onClick={submit}>Save question</Btn></div>
      </div>
    </Modal>
  );
}

export function QuestionBankAdmin() {
  const { items, save, remove, importMany, ready } = useQuestionBank();
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('All');
  const [edit, setEdit] = useState<BankItem | null>(null);
  const [importing, setImporting] = useState(false);
  const [raw, setRaw] = useState('');
  const [msg, setMsg] = useState('');
  const list = useMemo(() => items.filter((i) => (kind === 'All' || i.kind === kind) && `${i.q} ${i.subject} ${i.tag ?? ''}`.toLowerCase().includes(q.toLowerCase())), [items, kind, q]);
  const counts = (k: BankKind) => items.filter((i) => i.kind === k).length;

  const doImport = () => {
    try {
      const parsed = JSON.parse(raw) as Partial<BankItem>[];
      if (!Array.isArray(parsed)) { throw new Error('Expected a list.'); }
      const good: BankItem[] = []; let bad = 0;
      for (const p of parsed) {
        const item = { ...blank(p.kind ?? 'qa'), ...p, id: p.id ?? uid(), updatedAt: new Date().toISOString() } as BankItem;
        if (validateItem(item)) { bad += 1; } else { good.push(item); }
      }
      importMany(good);
      setMsg(`Imported ${good.length} question${good.length === 1 ? '' : 's'}${bad ? `, skipped ${bad} that were incomplete` : ''}.`);
      setImporting(false); setRaw('');
    } catch (e) { setMsg(`Could not read that JSON. ${e instanceof Error ? e.message : ''}`); }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Question bank" sub="Add or edit the questions students practise with. Changes reach Mock Tests, Mock Interview and Interview Prep live."
        actions={<div className="flex flex-wrap gap-2">
          <Btn variant="ghost" onClick={() => setImporting(true)}><Upload className="size-4" /> Import JSON</Btn>
          <Btn variant="ghost" onClick={() => downloadText('question-bank.json', JSON.stringify(items, null, 2))}><Download className="size-4" /> Export</Btn>
          <Btn onClick={() => setEdit(blank('mcq'))}><Plus className="size-4" /> Add question</Btn></div>} />
      <div className="grid gap-4 sm:grid-cols-3">
        {KINDS.map((k) => <Card key={k.id}><p className="text-tagline-3">{k.label}s added by admins</p><p className="text-heading-6 text-secondary font-medium">{counts(k.id)}</p></Card>)}
      </div>
      <p className="text-tagline-3">Built-in questions stay in place. Questions you add here are shown alongside them. Only admins can change this bank. Store key: {BANK_KEY}.</p>
      {msg && <p role="status" className="text-tagline-2 rounded-xl bg-primary-50 px-3 py-2 !text-primary-800">{msg}</p>}
      <Toolbar q={q} setQ={setQ} placeholder="Search questions, subjects or badges"><Select label="Type" value={kind} onChange={setKind} options={['All', 'mcq', 'interview', 'qa']} /></Toolbar>
      {!ready ? <Empty title="Loading..." /> : list.length === 0 ? <Empty title="No questions yet" sub="Click Add question to create the first one." /> : (
        <div className="space-y-3">{list.map((i) => (
          <Card key={i.id} className="flex flex-wrap items-start gap-3">
            <div className="min-w-[220px] flex-1 space-y-1.5">
              <div className="flex flex-wrap gap-1.5"><Pill tone="violet">{i.kind}</Pill><Pill tone="gray">{i.subject}</Pill><Pill tone={i.difficulty === 'Hard' ? 'red' : i.difficulty === 'Medium' ? 'yellow' : 'green'}>{i.difficulty}</Pill>{i.tag && <Pill tone="cyan">{i.tag}</Pill>}</div>
              <p className="text-tagline-2 text-secondary font-medium">{i.q}</p>
              {i.kind === 'mcq' && <p className="text-tagline-3">Answer: {(i.options ?? [])[i.answer ?? 0]}</p>}
              {i.kind === 'interview' && <p className="text-tagline-3">Keywords: {(i.keywords ?? []).join(', ')}</p>}
            </div>
            <div className="flex gap-1.5"><Btn size="sm" variant="ghost" onClick={() => setEdit(i)}><Pencil className="size-4" /> Edit</Btn><Btn size="sm" variant="ghost" onClick={() => { if (window.confirm('Delete this question?')) { remove(i.id); } }}><Trash2 className="size-4" /> Delete</Btn></div>
          </Card>))}</div>
      )}
      {edit && <Editor item={edit} onSave={(x) => { save(x); setEdit(null); setMsg('Question saved. Students see it now.'); }} onClose={() => setEdit(null)} />}
      {importing && (
        <Modal title="Import questions" onClose={() => setImporting(false)} wide>
          <p className="text-tagline-3 mb-2">Paste a JSON list. Each item needs kind (mcq, interview or qa), subject, q, difficulty, plus options and answer (mcq), keywords (interview) or a (qa).</p>
          <textarea rows={10} className={inputCls} value={raw} onChange={(e) => setRaw(e.target.value)} placeholder='[{"kind":"qa","subject":"DBMS / SQL","q":"What is an index?","difficulty":"Easy","a":"A structure that speeds up lookups.","tag":"Asked recently"}]' />
          <div className="mt-3 flex justify-end gap-2"><Btn variant="ghost" onClick={() => setImporting(false)}>Cancel</Btn><Btn onClick={doImport}>Import</Btn></div>
        </Modal>)}
    </div>
  );
}
