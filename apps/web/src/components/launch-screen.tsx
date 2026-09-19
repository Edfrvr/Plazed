"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { PlazedName } from "./wordmark";

// Times from the moment the app was opened (performance.now() counts from then).
const SHORTEST_MS = 1200; // long enough for the name to slide in and settle
const LONGEST_MS = 4000; // never hold the app back longer on a slow connection

/**
 * The installed app's opening screen (Edward, 2026-09-19): the icon on Plazed
 * red, in the same place as the phone's own opening screen, then the name
 * slides up beneath it, then the app fades in once it has loaded. It is in the
 * page's HTML so it paints at once, and globals.css shows it only in app mode,
 * so shared links opened in a browser go straight to the page.
 */
export function LaunchScreen() {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const timers: number[] = [];
    const leaveAfter = (ms: number) =>
      timers.push(window.setTimeout(() => setLeaving(true), Math.max(0, ms - performance.now())));

    const onLoad = () => leaveAfter(SHORTEST_MS);
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    leaveAfter(LONGEST_MS);

    return () => {
      window.removeEventListener("load", onLoad);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  return (
    <div
      aria-hidden
      className={`launch-screen fixed inset-0 z-100 bg-brand transition-opacity duration-300 ${
        leaving ? "pointer-events-none opacity-0" : ""
      }`}
    >
      {/* 40% of the screen width, like the startup images from scripts/make-splash.mjs. */}
      <Image
        src="/brand/icon-square.svg"
        alt=""
        width={240}
        height={240}
        priority
        className="absolute top-1/2 left-1/2 size-[min(40vw,240px)] -translate-1/2"
      />
      <PlazedName
        tone="white"
        className="launch-name absolute inset-x-0 top-[calc(50%+min(40vw,240px)*0.44)] mx-auto w-[min(52vw,312px)]"
      />
    </div>
  );
}
