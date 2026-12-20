'use client';

import logo from '@public/images/shared/syllabus-logo.png';
import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import LoginForm from './LoginForm';
import SignupForm from './SignupForm';
import SocialAuth from './SocialAuth';

type Mode = 'login' | 'signup';

const PLATE_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/e781b542-a83d-4cf2-a66a-44085485865d.jpg';
const VIDEO_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/197f7e27-faac-4bdc-916c-615ac962bf86.mp4';

const SLIDES = [
  {
    line1: 'Learn Smarter. Build Faster.',
    line2: 'Place Anywhere.',
    sub: 'From your first Career ID and ATS-checked resume to mock interviews, coding arenas, and verified campus placements.',
  },
  {
    line1: 'One Career ID. Every Role.',
    line2: 'Zero Friction.',
    sub: 'Maintain one structured profile with evidence-backed skills, projects, and credentials across the entire Syllabus ecosystem.',
  },
  {
    line1: '365 Challenges. Real Mocks.',
    line2: 'Total Readiness.',
    sub: 'Sharpen algorithms daily, simulate full hiring rounds, and connect with verified mentors to land your next opportunity.',
  },
];

/** Full-screen cinematic auth layout inspired by the Cutora sunset-towers design, tailored for Syllabus. */
const AuthSplit = ({ mode }: { mode: Mode }) => {
  const isLogin = mode === 'login';
  const [activeSlide, setActiveSlide] = useState(0);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  const slide = SLIDES[activeSlide];

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#1a1006] text-black lg:h-dvh lg:overflow-hidden">
      {/* Full-bleed cinematic plate + seamless looping video */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[#1a1006] bg-cover bg-center"
        style={{ backgroundImage: `url(${PLATE_URL})` }}
      >
        <video
          src={VIDEO_URL}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          onLoadedData={() => setVideoReady(true)}
          className={`h-full w-full object-cover transition-opacity duration-700 motion-reduce:hidden ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>

      {/* Soft readability washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 42%), linear-gradient(180deg, rgba(0,0,0,0.24) 0%, rgba(0,0,0,0) 24%), linear-gradient(0deg, rgba(20,10,0,0.62) 0%, rgba(20,10,0,0) 50%)',
        }}
      />

      {/* Two-column layout */}
      <div className="relative z-10 flex min-h-screen flex-col lg:h-dvh lg:flex-row">
        {/* Left: Cinematic Hero */}
        <aside
          aria-label="Syllabus"
          className="flex flex-1 flex-col justify-between px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))] text-white sm:px-10 sm:py-7 lg:px-14 lg:py-12 xl:px-20 xl:py-14"
        >
          {/* Top bar */}
          <header className="flex items-center justify-between gap-3">
            <Link href="/" aria-label="Syllabus home" className="inline-flex items-center gap-3">
              <Image
                src={logo}
                alt="Syllabus"
                priority
                className="h-auto w-[124px] brightness-0 invert drop-shadow sm:w-[165px]"
              />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#60A5FA] transition hover:opacity-80 sm:gap-2 sm:text-base"
            >
              <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span className="sm:hidden">Back</span>
              <span className="hidden sm:inline">Back to Website</span>
            </Link>
          </header>

          {/* Bottom-left pitch */}
          <div className="mt-6 max-w-2xl sm:mt-8 lg:mt-0">
            <h2 className="text-[26px] font-semibold leading-[1.12] tracking-tight text-white drop-shadow-sm sm:text-4xl xl:text-[54px]">
              <span className="block">{slide.line1}</span>
              <span className="block">{slide.line2}</span>
            </h2>
            <p className="mt-3 hidden max-w-xl text-sm leading-relaxed text-white/90 sm:block sm:text-base">
              {slide.sub}
            </p>
            {/* Interactive slider dots */}
            <div className="mt-3.5 flex items-center gap-2 sm:mt-6" role="tablist" aria-label="Highlights">
              {SLIDES.map((s, idx) => {
                const isOn = idx === activeSlide;
                return (
                  <button
                    key={s.line1}
                    type="button"
                    role="tab"
                    aria-selected={isOn}
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setActiveSlide(idx)}
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      isOn ? 'w-9 bg-[#3B82F6]' : 'w-2.5 bg-white/55 hover:bg-white/80'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right: Floating white card panel with even margin, zero internal scrollbar */}
        <main className="flex w-full shrink-0 p-2.5 pt-0 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4 sm:pt-0 lg:h-dvh lg:w-[44%] lg:max-w-[640px] lg:p-4 xl:p-5">
          <div className="flex flex-1 flex-col justify-center overflow-hidden rounded-[20px] bg-[#FEFEFE] px-5 py-5 shadow-2xl sm:px-9 lg:px-11 xl:px-14">
            <div className="mx-auto w-full max-w-[430px]">
              <div className="mb-4 space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight text-black sm:text-3xl xl:text-[34px]">
                  {isLogin ? 'Welcome Back!' : 'Create Account'}
                </h1>
                <p className="text-xs text-[#5F636B] sm:text-sm">
                  {isLogin
                    ? 'Log in to access your Syllabus Career ID and dashboard.'
                    : 'Start free — get set up on Syllabus in under a minute.'}
                </p>
              </div>

              {/* Clean segmented tab switcher */}
              <div
                className="mb-4 grid grid-cols-2 gap-1 rounded-full bg-[#F1F2F4] p-1"
                role="tablist"
                aria-label="Log in or create an account"
              >
                <Link
                  href="/login"
                  role="tab"
                  aria-selected={isLogin}
                  className={`rounded-full py-1.5 text-center text-sm font-medium transition ${
                    isLogin ? 'bg-[#161515] text-[#60A5FA] shadow' : 'text-[#5F636B] hover:text-black'
                  }`}
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  role="tab"
                  aria-selected={!isLogin}
                  className={`rounded-full py-1.5 text-center text-sm font-medium transition ${
                    !isLogin ? 'bg-[#161515] text-[#60A5FA] shadow' : 'text-[#5F636B] hover:text-black'
                  }`}
                >
                  Sign up
                </Link>
              </div>

              {isLogin ? <LoginForm /> : <SignupForm />}

              <div className="my-3.5 flex items-center gap-3 text-xs text-[#95999F]">
                <span className="h-px flex-1 bg-[#E9EAEC]" />
                <span>Or continue with:</span>
                <span className="h-px flex-1 bg-[#E9EAEC]" />
              </div>

              <SocialAuth />

              <p className="mt-4 text-center text-xs text-[#64686F] sm:text-sm">
                {isLogin ? "Don't have an account? " : 'Already have an account? '}
                <Link
                  href={isLogin ? '/signup' : '/login'}
                  className="font-semibold text-[#2563EB] hover:underline"
                >
                  {isLogin ? 'Sign up here' : 'Log in here'}
                </Link>
              </p>

              <p className="mt-2.5 text-center text-[11px] text-[#898D94]">
                By continuing you agree to our{' '}
                <Link href="/terms-conditions" className="text-[#2563EB] hover:underline">
                  Terms
                </Link>{' '}
                and{' '}
                <Link href="/privacy-policy" className="text-[#2563EB] hover:underline">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AuthSplit;
