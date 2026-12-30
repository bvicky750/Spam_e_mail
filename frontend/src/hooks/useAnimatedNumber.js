import { useEffect, useState } from 'react';

/**
 * Animates numeric KPI transitions smoothly while respecting prefers-reduced-motion.
 */
export function useAnimatedNumber(target, duration = 420) {
  const [displayValue, setDisplayValue] = useState(target);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !Number.isFinite(target)) {
      setDisplayValue(target);
      return undefined;
    }

    const startValue = Number.isFinite(displayValue) ? displayValue : 0;
    const diff = target - startValue;
    if (Math.abs(diff) < 0.01) {
      setDisplayValue(target);
      return undefined;
    }

    let frameId = 0;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(startValue + diff * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        setDisplayValue(target);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
    // Intentionally animate from the last rendered value toward the new target
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration]);

  return displayValue;
}
