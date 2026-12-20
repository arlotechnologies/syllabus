'use client';
import { Check, Copy } from 'lucide-react';
import { type ReactNode, useState } from 'react';

/** A small, safe Markdown renderer (no raw HTML): headings, lists, quotes, tables, code blocks, bold, italic, inline code, links. */
function Code({ lang, text }: { lang: string; text: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="my-3 overflow-hidden rounded-xl border border-white/10 bg-[#0d1117]">
      <div className="flex items-center justify-between bg-white/5 px-3 py-1.5 text-[11px] text-white/60">
        <span>{lang || 'code'}</span>
        <button onClick={() => { void navigator.clipboard.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); }); }} className="flex cursor-pointer items-center gap-1 hover:text-white">
          {done ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}{done ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 text-[13px] leading-relaxed text-[#e6edf3]"><code>{text}</code></pre>
    </div>
  );
}

function inline(s: string, k = 0): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;
  let last = 0; let m: RegExpExecArray | null; let i = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) { out.push(s.slice(last, m.index)); }
    const t = m[0]; const key = `${k}-${i++}`;
    if (t.startsWith('`')) { out.push(<code key={key} className="rounded bg-black/10 px-1.5 py-0.5 text-[0.9em] dark:bg-white/10">{t.slice(1, -1)}</code>); }
    else if (t.startsWith('**')) { out.push(<strong key={key}>{inline(t.slice(2, -2), i)}</strong>); }
    else if (t.startsWith('[')) { const mm = /\[([^\]]+)\]\(([^)]+)\)/.exec(t); if (mm) { out.push(<a key={key} href={mm[2]} target="_blank" rel="noopener noreferrer" className="text-primary-600 underline">{mm[1]}</a>); } }
    else { out.push(<em key={key}>{t.slice(1, -1)}</em>); }
    last = m.index + t.length;
  }
  if (last < s.length) { out.push(s.slice(last)); }
  return out;
}

export function Markdown({ text }: { text: string }) {
  const lines = text.split('\n');
  const nodes: ReactNode[] = [];
  let i = 0; let n = 0;
  while (i < lines.length) {
    const line = lines[i];
    const fence = /^```(\w*)/.exec(line);
    if (fence) {
      const buf: string[] = []; i++;
      while (i < lines.length && !lines[i].startsWith('```')) { buf.push(lines[i]); i++; }
      i++; nodes.push(<Code key={n++} lang={fence[1]} text={buf.join('\n')} />); continue;
    }
    const h = /^(#{1,4})\s+(.*)/.exec(line);
    if (h) { nodes.push(<p key={n++} className={h[1].length <= 2 ? 'mt-4 mb-1 text-lg font-semibold' : 'mt-3 mb-1 font-semibold'}>{inline(h[2])}</p>); i++; continue; }
    if (/^\s*([-*•])\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*•])\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*([-*•])\s+/, '')); i++; }
      nodes.push(<ul key={n++} className="my-2 list-disc space-y-1 pl-6">{items.map((x, j) => <li key={j}>{inline(x, j)}</li>)}</ul>); continue;
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*\d+[.)]\s+/, '')); i++; }
      nodes.push(<ol key={n++} className="my-2 list-decimal space-y-1 pl-6">{items.map((x, j) => <li key={j}>{inline(x, j)}</li>)}</ol>); continue;
    }
    if (line.startsWith('>')) {
      const q: string[] = [];
      while (i < lines.length && lines[i].startsWith('>')) { q.push(lines[i].replace(/^>\s?/, '')); i++; }
      nodes.push(<blockquote key={n++} className="my-2 border-l-4 border-primary-400/60 pl-3 opacity-80">{inline(q.join(' '))}</blockquote>); continue;
    }
    if (line.includes('|') && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1] ?? '')) {
      const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(line); i += 2; const rows: string[][] = [];
      while (i < lines.length && lines[i].includes('|')) { rows.push(cells(lines[i])); i++; }
      nodes.push(<div key={n++} className="my-3 overflow-x-auto"><table className="w-full border-collapse text-sm"><thead><tr>{head.map((c, j) => <th key={j} className="border-b border-black/15 px-3 py-1.5 text-left font-semibold">{inline(c)}</th>)}</tr></thead><tbody>{rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k} className="border-b border-black/10 px-3 py-1.5">{inline(c)}</td>)}</tr>)}</tbody></table></div>); continue;
    }
    if (!line.trim()) { i++; continue; }
    const para: string[] = [line]; i++;
    while (i < lines.length && lines[i].trim() && !/^(```|#{1,4}\s|\s*([-*•]|\d+[.)])\s|>)/.test(lines[i])) { para.push(lines[i]); i++; }
    nodes.push(<p key={n++} className="my-1.5 leading-relaxed">{inline(para.join(' '))}</p>);
  }
  return <div className="text-[15px]">{nodes}</div>;
}
