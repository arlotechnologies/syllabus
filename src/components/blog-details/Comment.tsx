'use client';

import studentsAvatar from '@public/images/portals/students.svg';
import Image from 'next/image';
import Link from 'next/link';
import { FormEvent, useState } from 'react';
import RevealAnimation from '../animation/RevealAnimation';

type PostedComment = { name: string; message: string; date: string };

const Comment = () => {
  const [comments, setComments] = useState<PostedComment[]>([
    {
      name: 'Syllabus India Editorial Team',
      date: '2026-12-20',
      message: 'Have a question about campus placements, coding prep, or resumes? Leave a note below and share what topic you want covered next.',
    },
  ]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'sending') { return; }
    setStatus('sending');
    setFeedback('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'comment', name, email, message }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatus('error');
        setFeedback(data.error ?? 'Could not submit your comment.');
        return;
      }
      setComments((prev) => [...prev, { name: name.trim(), message: message.trim(), date: new Date().toISOString().slice(0, 10) }]);
      setStatus('done');
      setFeedback('Comment posted.');
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setStatus('error');
      setFeedback('Network error. Please try again.');
    }
  };

  return (
    <RevealAnimation delay={0.2}>
      <article className="mx-auto mt-10 max-w-[850px] md:mt-[72px]">
        <div className="mb-[70px] space-y-6">
          <h5 className="text-heading-4">Comments</h5>
          {comments.map((c, idx) => (
            <div key={`${c.name}-${idx}`} className="space-y-3">
              <div className="flex items-center gap-3">
                <figure className="size-14 overflow-hidden rounded-2xl bg-linear-[156deg,_#FFF_32.92%,_#A585FF_91%]">
                  <Image
                    src={studentsAvatar}
                    className="size-14 object-cover object-center"
                    alt={`${c.name}'s avatar`}
                    width={56}
                    height={56}
                    loading="lazy"
                  />
                </figure>
                <div>
                  <h3 className="text-tagline-1 font-medium">{c.name}</h3>
                  <time
                    dateTime={c.date}
                    className="text-tagline-2 text-secondary/60 dark:text-accent/60 flex items-center gap-2 font-normal">
                    {c.date}
                  </time>
                </div>
              </div>
              <p>{c.message}</p>
            </div>
          ))}
        </div>
        <div className="dark:bg-background-8 max-w-[850px] rounded-[20px] bg-white px-4 py-6 md:w-full md:p-6 lg:p-[42px]">
          <form onSubmit={handleSubmit}>
            <fieldset className="mb-8 flex w-full flex-col items-start justify-start gap-2">
              <label htmlFor="fullName" className="text-tagline-1 text-secondary dark:text-accent font-medium">
                Full Name
              </label>
              <input
                type="text"
                name="fullName"
                id="fullName"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="placeholder:text-tagline-1 dark:placeholder:text-accent/60 dark:text-accent border-stroke-3 dark:border-stroke-6 focus-visible:outline-primary-500 w-full rounded-full border px-[18px] py-3 font-normal placeholder:font-normal focus-visible:outline"
                aria-required="true"
              />
            </fieldset>
            <fieldset className="mb-8 flex w-full flex-col items-start justify-start gap-2">
              <label htmlFor="emailAddress" className="text-tagline-1 text-secondary dark:text-accent font-medium">
                Email address
              </label>
              <input
                type="email"
                required
                name="emailAddress"
                id="emailAddress"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="placeholder:text-tagline-1 dark:placeholder:text-accent/60 dark:text-accent border-stroke-3 dark:border-stroke-6 focus-visible:outline-primary-500 w-full rounded-full border px-[18px] py-3 font-normal placeholder:font-normal focus-visible:outline"
                aria-required="true"
              />
            </fieldset>
            <fieldset className="mb-4 flex w-full flex-col items-start justify-start gap-2">
              <label htmlFor="messages" className="text-tagline-1 text-secondary dark:text-accent font-medium">
                Message
              </label>
              <textarea
                name="messages"
                id="messages"
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Enter your message"
                className="placeholder:text-tagline-1 dark:placeholder:text-accent/60 dark:text-accent border-stroke-3 dark:border-stroke-6 focus-visible:outline-primary-500 min-h-[120px] w-full resize-none rounded-xl border px-[18px] py-3 font-normal placeholder:font-normal focus-visible:outline"
                aria-required="true"
              />
            </fieldset>
            <fieldset className="mb-4 flex items-center gap-2">
              <label htmlFor="agree-terms" className="flex cursor-pointer items-center gap-x-3">
                <input id="agree-terms" type="checkbox" className="peer sr-only" required />
                <span className="border-stroke-3 dark:border-stroke-7 after:bg-primary-500 peer-checked:border-primary-500 relative size-4 cursor-pointer rounded-full border after:absolute after:top-1/2 after:left-1/2 after:size-2.5 after:-translate-x-1/2 after:-translate-y-1/2 after:rounded-full after:opacity-0 peer-checked:after:opacity-100" />
                <span className="text-tagline-3 text-secondary/60 dark:text-accent/60">
                  I agree with the{' '}
                  <Link href="/terms-conditions" className="text-primary-500 text-tagline-3 underline">
                    terms and conditions
                  </Link>
                </span>
              </label>
            </fieldset>
            {feedback && (
              <p role={status === 'error' ? 'alert' : 'status'} className={`text-tagline-3 mb-4 ${status === 'error' ? 'text-red-600' : 'text-emerald-700'}`}>
                {feedback}
              </p>
            )}
            <button
              type="submit"
              disabled={status === 'sending'}
              className="btn btn-secondary dark:btn-accent btn-md hover:btn-primary w-full first-letter:uppercase before:content-none disabled:opacity-60"
              aria-label="Submit comment form">
              {status === 'sending' ? 'Submitting...' : 'Submit'}
            </button>
          </form>
        </div>
      </article>
    </RevealAnimation>
  );
};

export default Comment;
