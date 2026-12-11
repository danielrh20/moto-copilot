"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

export function useCountUp(target: number, duration = 900): number {
  const reduced = useReducedMotion() === true;
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (reduced) {
      return;
    }

    let frame = 0;
    const start = performance.now();
    const from = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(from + (target - from) * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration, reduced]);

  return reduced ? target : value;
}
