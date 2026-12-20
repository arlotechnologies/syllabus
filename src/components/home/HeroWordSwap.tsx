'use client';
import { FlippingWordSwap } from '@/components/ui/flipping-word-swap';

/** The last word of the hero headline. Hover or tap to flip it. */
const HeroWordSwap = () => (
  <FlippingWordSwap word1="opportunity." word2="offer letter." className="text-primary-500 italic" toClassName="text-[#3f8a00]" />
);

export default HeroWordSwap;
