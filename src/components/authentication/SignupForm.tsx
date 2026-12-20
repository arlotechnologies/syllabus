'use client';
import { type FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Role, signUp } from '@/lib/auth';

const inputCls =
  'h-10.5 w-full rounded-[10px] border border-[#E2E4E7] bg-white px-3 text-base text-black placeholder:text-[#95999F] focus:border-[#9aa3b2] focus:outline-none sm:text-sm';
const labelCls = 'block text-xs font-medium text-black select-none';

const SignupForm = () => {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [role, setRole] = useState<Role>('student');
  const [error, setError] = useState('');
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) { return setError('Use at least 8 characters for your password.'); }
    if (password !== confirm) { return setError('The passwords do not match.'); }
    if (!name.trim()) { setError('Enter your full name.'); return; }
    setBusy(true);
    try {
      const result = await signUp(name.trim(), email.trim(), password, role);
      if (!result.ok) { setError(result.error); return; }
      if (!result.needsConfirmation) { router.replace('/dashboard'); return; }
      setDone('Check your inbox to confirm your email, then log in.');
    } catch {
      setError('Could not reach the sign-up service. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-2xl bg-emerald-50 p-4 text-center">
        <p className="text-sm font-medium text-emerald-900">{done}</p>
        {role !== 'student' && (
          <p className="mt-1.5 text-xs text-emerald-800">
            Your {role.replace('-', ' ')} access will be reviewed by an administrator. Until then you can use the student workspace.
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <fieldset className="space-y-1">
          <label htmlFor="username" className={labelCls}>Full name</label>
          <input type="text" id="username" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="Your full name" />
        </fieldset>
        <fieldset className="space-y-1">
          <label htmlFor="role" className={labelCls}>I am a</label>
          <select id="role" value={role} onChange={(e) => setRole(e.target.value as Role)} className={inputCls}>
            <option value="student">Student</option>
            <option value="recruiter">Recruiter</option>
            <option value="hr">HR manager</option>
            <option value="placement-officer">Placement officer</option>
          </select>
        </fieldset>
      </div>
      <fieldset className="space-y-1">
        <label htmlFor="email" className={labelCls}>Email</label>
        <input type="email" id="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="Input your email" />
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        <fieldset className="space-y-1">
          <label htmlFor="password" className={labelCls}>Password</label>
          <input type="password" id="password" required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} placeholder="Min 8 chars" />
        </fieldset>
        <fieldset className="space-y-1">
          <label htmlFor="confirm-password" className={labelCls}>Confirm</label>
          <input type="password" id="confirm-password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputCls} placeholder="Re-enter" />
        </fieldset>
      </div>
      {error && <p role="alert" className="rounded-xl bg-[#ffe4dc] px-3 py-1.5 text-xs text-[#b3361a]">{error}</p>}
      <div className="pt-1">
        <button
          type="submit"
          disabled={busy}
          className="h-11 w-full rounded-full bg-[#2563EB] text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D4ED8] hover:shadow-lg disabled:opacity-60"
        >
          {busy ? 'Creating account...' : 'Sign up'}
        </button>
      </div>
    </form>
  );
};

export default SignupForm;

