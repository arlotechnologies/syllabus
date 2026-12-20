'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useSession } from '@/lib/auth';

export default function DashboardIndex() {
  const router = useRouter();
  const { status, profile, error } = useSession();
  useEffect(() => {
    if (status === 'ready') {
      router.replace(profile ? '/dashboard/' + profile.role : '/dashboard/student');
    }
  }, [profile, router, status]);
  return (
    <main className="grid min-h-screen place-content-center gap-4 px-6 text-center">
      <p role={error ? 'alert' : 'status'}>{error || 'Opening your workspace…'}</p>
      {error && <Link className="text-primary-700 underline" href="/login">Return to sign in</Link>}
    </main>
  );
}
