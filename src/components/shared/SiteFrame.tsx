'use client';

import { usePathname, useRouter } from 'next/navigation';
import { ReactNode, useEffect } from 'react';
import Footer from './footer/Footer';
import HeaderWrapper from './HeaderWrapper';

/**
 * The template hides every `[data-ns-animate]` element with CSS and relies on GSAP to reveal it.
 * If the animation script cannot attach (for example a lazily loaded child during hydration), that content
 * would stay invisible. Elements GSAP has taken over carry an inline opacity; any that do not are revealed here.
 */
const revealStuck = () => {
  document.querySelectorAll<HTMLElement>('[data-ns-animate]').forEach((el) => {
    if (!el.style.opacity) {el.style.opacity = '1';}
  });
};

// Marketing pages get the site header and footer; the app dashboards bring their own shell.
const SiteFrame = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const router = useRouter();

  // Supabase appends auth errors to the URL hash (for example an expired email link). Send them somewhere useful.
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.includes('error_code=')) {return;}
    const code = new URLSearchParams(hash.slice(1)).get('error_code');
    router.replace(code === 'otp_expired' ? '/login?notice=expired' : '/login');
  }, [router]);
  const isApp = pathname?.startsWith('/dashboard') || pathname === '/login' || pathname === '/signup' || pathname === '/ai' || pathname === '/ai/chat' || pathname === '/startup-map';

  useEffect(() => {
    const timers = [300, 1200, 3000].map((ms) => window.setTimeout(revealStuck, ms));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [pathname]);

  if (isApp) {return <>{children}</>;}

  return (
    <>
      <HeaderWrapper />
      {children}
      <Footer />
    </>
  );
};

export default SiteFrame;
