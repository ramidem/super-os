"use client";

import React, { useState } from "react";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";

/** Slides content in on first view and remounts it then, so its chart animations start in sight. */
export function Reveal({ children }: { children: React.ReactNode }) {
  const [seen, setSeen] = useState(false);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <m.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          onViewportEnter={() => setSeen(true)}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <React.Fragment key={String(seen)}>{children}</React.Fragment>
        </m.div>
      </MotionConfig>
    </LazyMotion>
  );
}
