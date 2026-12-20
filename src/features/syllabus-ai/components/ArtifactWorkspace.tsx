'use client';

import type { AIArtifact } from '../types';
import { Check, Copy, Download, Maximize2, Minimize2, X } from 'lucide-react';
import { useState } from 'react';

export interface ArtifactWorkspaceProps {
  artifact: AIArtifact;
  onChange: (next: AIArtifact) => void;
  onClose: () => void;
}

export function ArtifactWorkspace({ artifact, onChange, onClose }: ArtifactWorkspaceProps) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const download = () => {
    const ext = artifact.kind === 'code' ? 'txt' : 'md';
    const blob = new Blob([artifact.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${artifact.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'syllabus-artifact'}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <aside
      aria-label="Syllabus Studio Workspace"
      className={`flex flex-col border-l border-[#DFE4EB] bg-white dark:border-white/10 dark:bg-[#13171E] ${
        expanded ? 'fixed inset-0 z-50 border-l-0' : 'h-full w-full'
      }`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#DFE4EB] px-4 py-3 dark:border-white/10">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#7C31F6] dark:text-[#A585FF]">
            Syllabus Studio · {artifact.kind}
          </p>
          <input
            value={artifact.title}
            onChange={(e) => onChange({ ...artifact, title: e.target.value, updatedAt: Date.now() })}
            className="w-full bg-transparent text-sm font-semibold text-[#1A1A1C] focus:outline-none dark:text-white"
            aria-label="Artifact title"
          />
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Copy content"
            onClick={() => {
              void navigator.clipboard.writeText(artifact.content).then(() => {
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1500);
              });
            }}
            className="cursor-pointer rounded-lg p-1.5 text-[#5F636B] hover:bg-[#F4F5F8] dark:text-slate-300 dark:hover:bg-white/10"
          >
            {copied ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
          </button>
          <button
            type="button"
            aria-label="Download artifact"
            onClick={download}
            className="cursor-pointer rounded-lg p-1.5 text-[#5F636B] hover:bg-[#F4F5F8] dark:text-slate-300 dark:hover:bg-white/10"
          >
            <Download className="size-4" />
          </button>
          <button
            type="button"
            aria-label={expanded ? 'Exit fullscreen' : 'Expand workspace'}
            onClick={() => setExpanded((v) => !v)}
            className="cursor-pointer rounded-lg p-1.5 text-[#5F636B] hover:bg-[#F4F5F8] dark:text-slate-300 dark:hover:bg-white/10"
          >
            {expanded ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </button>
          <button
            type="button"
            aria-label="Close workspace"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-[#5F636B] hover:bg-[#F4F5F8] dark:text-slate-300 dark:hover:bg-white/10"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
      <textarea
        value={artifact.content}
        onChange={(e) => onChange({ ...artifact, content: e.target.value, updatedAt: Date.now() })}
        spellCheck={artifact.kind !== 'code'}
        aria-label="Artifact editor"
        className={`flex-1 resize-none bg-[#FCFCFD] p-4 text-sm leading-relaxed text-[#1A1A1C] focus:outline-none dark:bg-[#0F1217] dark:text-slate-100 ${
          artifact.kind === 'code' ? 'font-mono' : ''
        }`}
      />
      <div className="flex items-center justify-between border-t border-[#DFE4EB] px-4 py-2 text-[11px] text-[#5F636B] dark:border-white/10 dark:text-slate-400">
        <span>Editable draft · {artifact.content.split(/\s+/).filter(Boolean).length} words</span>
        <span>Saved locally</span>
      </div>
    </aside>
  );
}
