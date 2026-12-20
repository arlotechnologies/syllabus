'use client';

import githubImage from '@public/images/icons/github.svg';
import googleImage from '@public/images/icons/google.svg';
import Image from 'next/image';
import { useState } from 'react';
import { socialSignIn } from '@/lib/auth';

const SocialAuth = () => {
  const [error, setError] = useState('');
  const [loadingProvider, setLoadingProvider] = useState<'google' | 'github' | null>(null);

  const handleGoogle = async () => {
    setError('');
    setLoadingProvider('google');
    const r = await socialSignIn('google');
    setLoadingProvider(null);
    if (!r.ok && r.error) {
      setError(r.error);
    }
  };

  const handleGithub = async () => {
    setError('');
    setLoadingProvider('github');
    const r = await socialSignIn('github');
    setLoadingProvider(null);
    if (!r.ok && r.error) {
      setError(r.error);
    }
  };

  return (
    <div className="space-y-3">
      {/* Google Login */}
      <button
        type="button"
        disabled={Boolean(loadingProvider)}
        onClick={handleGoogle}
        className="border-stroke-3 dark:border-stroke-7 hover:border-primary-400 hover:bg-primary-50/40 group flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border px-6 py-3 transition-all duration-300 disabled:opacity-60"
      >
        <span className="block size-5 shrink-0">
          <Image src={googleImage} alt="Google" className="size-full" />
        </span>
        <span className="text-tagline-2 text-secondary dark:text-accent font-medium">
          {loadingProvider === 'google' ? 'Redirecting to Google...' : 'Continue with Google'}
        </span>
      </button>

      {/* GitHub Login */}
      <button
        type="button"
        disabled={Boolean(loadingProvider)}
        onClick={handleGithub}
        className="border-stroke-3 dark:border-stroke-7 hover:border-slate-800 hover:bg-slate-100/70 dark:hover:bg-slate-900 group flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border px-6 py-3 transition-all duration-300 disabled:opacity-60"
      >
        <span className="block size-5 shrink-0 text-slate-900 dark:text-white">
          <Image src={githubImage} alt="GitHub" className="size-full" />
        </span>
        <span className="text-tagline-2 text-secondary dark:text-accent font-medium">
          {loadingProvider === 'github' ? 'Redirecting to GitHub...' : 'Continue with GitHub'}
        </span>
      </button>

      {error && <p role="alert" className="text-tagline-3 text-center !text-[#b3361a] pt-1">{error}</p>}
    </div>
  );
};

export default SocialAuth;
