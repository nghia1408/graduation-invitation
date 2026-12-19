import { useCallback, useEffect, useState } from 'react';

export function useAutoScroll({ speed = 55, delay = 1800 } = {}) {
  const [running, setRunning] = useState(false);
  const pause = useCallback(() => setRunning(false), []);
  const start = useCallback(() => setRunning(true), []);

  useEffect(() => {
    if (!running) return;
    let frame;
    let previous;
    let position = window.scrollY;
    const beginsAt = performance.now() + delay;

    function advance(now) {
      if (now < beginsAt) { frame = requestAnimationFrame(advance); return; }
      const elapsed = previous === undefined ? 0 : Math.min(now - previous, 64);
      previous = now;
      const bottom = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (window.scrollY >= bottom - 1) { pause(); return; }
      position = Math.min(bottom, position + speed * elapsed / 1000);
      // Override CSS smooth scrolling so successive animation frames do not compete.
      window.scrollTo({ top: position, behavior: 'instant' });
      frame = requestAnimationFrame(advance);
    }
    function onInteraction() {
      pause();
    }
    function onKey(event) {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Tab', 'Escape'].includes(event.key)) onInteraction(event);
    }
    function onVisibility() { if (document.hidden) pause(); }
    frame = requestAnimationFrame(advance);
    window.addEventListener('wheel', onInteraction, { passive: true });
    window.addEventListener('touchstart', onInteraction, { passive: true });
    window.addEventListener('pointerdown', onInteraction, { passive: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('focusin', onInteraction);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('wheel', onInteraction);
      window.removeEventListener('touchstart', onInteraction);
      window.removeEventListener('pointerdown', onInteraction);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('focusin', onInteraction);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [running, speed, delay, pause]);
  return { running, start, pause };
}
