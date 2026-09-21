"use client";

import { useEffect } from "react";

/**
 * The short buzz under a finger when something is tapped (Edward, 2026-09-21).
 * Android phones can do it from the web; iPhone cannot, and only a real App
 * Store app (D1) will feel it there. The dimming on press, which every phone
 * gets, is in globals.css.
 */
export function TapFeedback() {
  useEffect(() => {
    if (typeof navigator.vibrate !== "function") return;

    const buzz = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (target?.closest('button:not(:disabled), a, [role="button"]')) navigator.vibrate(8);
    };

    document.addEventListener("pointerdown", buzz);
    return () => document.removeEventListener("pointerdown", buzz);
  }, []);

  return null;
}
