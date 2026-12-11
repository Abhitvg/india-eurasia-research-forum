'use client';

import { LazyMotion, domAnimation } from 'motion/react';

/** Loads only the animation features the public pages use, so phones download and run less script. */
export default function Motion({ children }: { children: React.ReactNode }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>;
}
