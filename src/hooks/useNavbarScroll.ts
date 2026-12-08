import { useEffect, useState } from "react";

/**
 * Scroll state for the dashboard navbar:
 * - scrolled: glass gets denser and the bar shrinks slightly
 * - hidden: hides when scrolling down, reveals when scrolling up
 * One passive listener, throttled with rAF, with a movement guard so tiny
 * scroll jitter never flickers the bar.
 */
export function useNavbarScroll() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 16);
      const dy = y - lastY;
      if (y < 64) {
        setHidden(false);
      } else if (dy > 8) {
        setHidden(true);
      } else if (dy < -8) {
        setHidden(false);
      }
      if (Math.abs(dy) > 8) lastY = y;
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return { scrolled, hidden };
}
