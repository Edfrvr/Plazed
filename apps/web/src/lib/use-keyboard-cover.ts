"use client";

import { useEffect, useState } from "react";

/**
 * How much of the screen the phone's keyboard is covering. On iPhone the page
 * keeps its full height when the keyboard opens, so a sheet sitting at the
 * bottom ends up behind it; this is what lifts it clear.
 */
export function useKeyboardCover(): number {
  const [cover, setCover] = useState(0);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    const measure = () =>
      setCover(Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop));

    measure();
    viewport.addEventListener("resize", measure);
    viewport.addEventListener("scroll", measure);
    return () => {
      viewport.removeEventListener("resize", measure);
      viewport.removeEventListener("scroll", measure);
    };
  }, []);

  return cover;
}

/**
 * A panel that slides up from the bottom. Built on the browser's own dialog so
 * Escape, focus trapping and the backdrop behave correctly without us
 * reimplementing them.
 */
