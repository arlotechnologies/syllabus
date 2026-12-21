'use client';
import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { resendConfirmation, signIn } from '@/lib/auth';

const LoginForm = () => {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [resent, setResent] = useState(false);

  useEffect(() => {
    const n = new URLSearchParams(window.location.search).get('notice');
    if (n === 'confirmed') { setNotice('Email confirmed. You can log in now.'); }
    if (n === 'deleted') { setNotice('Your account and saved data have been permanently deleted.'); }
    if (n === 'expired') { setNotice('That confirmation link was already used or has expired. If you already confirmed, just log in.'); }
  }, []);

  const resend = async () => {
    setError('');
    const r = await resendConfirmation(email.trim());
    if (r.ok) { setResent(true); setNotice('A new confirmation email is on its way. Use the newest link once.'); } else { setError(r.error ?? 'Could not resend the email.'); }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const res = await signIn(email.trim(), password);
    setBusy(false);
    if (!res.ok) { setError(res.error); return; }
    const next = new URLSearchParams(window.location.search).get('next');
    const home = '/dashboard/' + res.profile.role;
    const target = next && (next === '/ai/chat' || next === home || next.startsWith(home + '/')) ? next : home;
    router.replace(target);
  };

  return (
    <form onSubmit={submit}>
      <fieldset className="mb-3 space-y-1">
        <label htmlFor="email" className="block text-sm font-medium text-black select-none">Email</label>
        <input
          type="email"
          id="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-11 w-full rounded-[10px] border border-[#E2E4E7] bg-white px-3.5 text-base text-black placeholder:text-[#95999F] focus:border-[#9aa3b2] focus:outline-none sm:text-sm"
          placeholder="Input your email"
        />
      </fieldset>
      <fieldset className="mb-2.5 space-y-1">
        <label htmlFor="password" className="block text-sm font-medium text-black select-none">Password</label>
        <div className="relative">
          <input
            type={showPw ? 'text' : 'password'}
            id="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-11 w-full rounded-[10px] border border-[#E2E4E7] bg-white pl-3.5 pr-11 text-base text-black placeholder:text-[#95999F] focus:border-[#9aa3b2] focus:outline-none sm:text-sm"
            placeholder="Input your password"
          />
          <button
            type="button"
            onClick={() => setShowPw((s) => !s)}
            aria-label={showPw ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#868991] hover:text-black"
          >
            {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </fieldset>
      <div className="flex items-center justify-end">
        <Link href="/support" className="text-xs font-medium text-[#2563EB] hover:underline">Forgot Password?</Link>
      </div>
      {notice && <p role="status" className="mt-2.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800">{notice}</p>}
      {error && <p role="alert" className="mt-2.5 rounded-xl bg-[#ffe4dc] px-3 py-1.5 text-xs text-[#b3361a]">{error}</p>}
      {(/not confirmed/i.test(error) || /expired/.test(notice)) && !resent && email && (
        <button type="button" onClick={resend} className="mt-2 cursor-pointer text-xs font-medium text-[#2563EB] underline">Resend confirmation email</button>
      )}
      <div className="mt-4">
        <button
          type="submit"
          disabled={busy}
          className="h-11 w-full rounded-full bg-[#2563EB] text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D4ED8] hover:shadow-lg disabled:opacity-60"
        >
          {busy ? 'Signing in...' : 'Login'}
        </button>
      </div>
      {process.env.NODE_ENV !== 'production' && (
        <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-2 text-[11px] text-blue-900">
          Demo: <code className="font-semibold">student@syllabus.edu</code> / <code className="font-semibold">Syllabus@123</code>{' '}
          <button
            type="button"
            onClick={() => { setEmail('student@syllabus.edu'); setPassword('Syllabus@123'); }}
            className="cursor-pointer font-bold text-[#1D4ED8] underline"
          >
            Fill
          </button>
        </div>
      )}
    </form>
  );
};

export default LoginForm;

