"use client";

import { useEffect } from "react";

/**
 * Enables smooth anchor scrolling only after the visitor interacts with the
 * page. On a fresh load (especially a deep link such as /#materi) the browser
 * jumps straight to the fragment, so the reveal animations start immediately.
 */
export function SmoothScroll() {
  useEffect(() => {
    const root = document.documentElement;
    const enable = () => {
      root.dataset.smoothScroll = "true";
    };

    const events: Array<keyof WindowEventMap> = [
      "pointerdown",
      "keydown",
      "wheel",
      "touchstart",
    ];

    events.forEach((event) =>
      window.addEventListener(event, enable, { once: true, passive: true }),
    );

    return () => {
      events.forEach((event) => window.removeEventListener(event, enable));
      delete root.dataset.smoothScroll;
    };
  }, []);

  return null;
}
