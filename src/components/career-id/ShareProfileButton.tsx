'use client';

import { Check, Share2 } from 'lucide-react';
import { useState } from 'react';

export default function ShareProfileButton({ username, canonicalUrl }: { username: string; canonicalUrl?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const url = canonicalUrl ?? new URL('/in/' + encodeURIComponent(username), window.location.origin).href;
    try {await navigator.clipboard.writeText(url);} catch {window.prompt('Copy the public profile link', url);return;}
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Share2 className="h-3.5 w-3.5" />}
      {copied ? 'Link Copied' : 'Share Profile'}
    </button>
  );
}
