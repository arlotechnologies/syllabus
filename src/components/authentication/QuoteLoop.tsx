'use client';
import { useEffect, useState } from 'react';

// Attributions marked (attributed) are commonly credited to the person but not firmly sourced.
const QUOTES: { text: string; by: string }[] = [
  { text: 'Education is the most powerful weapon which you can use to change the world.', by: 'Nelson Mandela' },
  { text: 'The beautiful thing about learning is that no one can take it away from you.', by: 'B. B. King' },
  { text: 'Live as if you were to die tomorrow. Learn as if you were to live forever.', by: 'Mahatma Gandhi (attributed)' },
  { text: 'An investment in knowledge pays the best interest.', by: 'Benjamin Franklin (attributed)' },
  { text: 'Education is not the filling of a pail, but the lighting of a fire.', by: 'W. B. Yeats (attributed)' },
  { text: 'The roots of education are bitter, but the fruit is sweet.', by: 'Aristotle (attributed)' },
  { text: 'Develop a passion for learning. If you do, you will never cease to grow.', by: 'Anthony J. D’Angelo' },
  { text: 'The more that you read, the more things you will know. The more that you learn, the more places you’ll go.', by: 'Dr. Seuss' },
  { text: 'Education is the passport to the future, for tomorrow belongs to those who prepare for it today.', by: 'Malcolm X' },
  { text: 'Wisdom is not a product of schooling but of the lifelong attempt to acquire it.', by: 'Albert Einstein (attributed)' },
];

/** Ten education quotes that fade in turn, forever. Pauses while the pointer is over it. */
const QuoteLoop = ({ intervalMs = 6500 }: { intervalMs?: number }) => {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) {return;}
    const t = window.setInterval(() => setI((n) => (n + 1) % QUOTES.length), intervalMs);
    return () => window.clearInterval(t);
  }, [paused, intervalMs]);

  return (
    <figure onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-live="off" className="w-full px-10 pb-12 pt-6 text-white [text-shadow:0_1px_14px_rgba(40,10,100,0.55)] xl:px-14">
      <div className="relative min-h-[130px]">
        {QUOTES.map((q, k) => (
          <blockquote key={q.by + k} aria-hidden={k !== i} className={`absolute inset-0 transition-all duration-700 ease-out ${k === i ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'}`}>
            <p className="!text-heading-6 xl:!text-heading-5 max-w-[920px] !leading-snug !font-medium !text-white">&ldquo;{q.text}&rdquo;</p>
            <figcaption className="text-tagline-2 mt-3 !text-white/85">{q.by}</figcaption>
          </blockquote>
        ))}
      </div>
    </figure>
  );
};

export default QuoteLoop;
