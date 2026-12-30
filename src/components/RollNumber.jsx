import { useEffect, useRef, useState } from 'react';

export function RollNumber({ value, prefix = '', suffix = '', duration = 680, className = '' }) {
  const numericTarget = Number.isFinite(Number(value)) ? Math.round(Number(value)) : 0;
  const [display, setDisplay] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return numericTarget;
    }
    return 0;
  });
  const currentRef = useRef(display);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || duration <= 0) {
      currentRef.current = numericTarget;
      setDisplay(numericTarget);
      return undefined;
    }

    const from = currentRef.current;
    const to = numericTarget;
    if (from === to) {
      setDisplay(to);
      return undefined;
    }

    let rafId = null;
    const start = performance.now();

    const step = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(from + (to - from) * eased);
      currentRef.current = next;
      setDisplay(next);
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        currentRef.current = to;
        setDisplay(to);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [numericTarget, duration]);

  return (
    <span className={`tabular ${className}`.trim()}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}
