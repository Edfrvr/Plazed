"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PILL_ITEMS, SEARCH_ITEM, type NavItem } from "./nav-items";

/** Ignore scrolls smaller than this, so a shaky thumb does not flicker the nav. */
const STEP = 8;
/** Never hide near the top of the page. */
const KEEP_VISIBLE_ABOVE = 80;

/** True while the customer is scrolling down the page, away from the top. */
function useScrollingDown() {
  const [down, setDown] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;
    let frame = 0;

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        const moved = y - lastY.current;
        if (Math.abs(moved) < STEP) return;
        lastY.current = y;
        setDown(moved > 0 && y > KEEP_VISIBLE_ABOVE);
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return down;
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const { href, label, icon: Icon } = item;
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex size-full flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-medium ${
        active ? "text-brand" : "text-muted"
      }`}
    >
      <Icon aria-hidden className="size-6" strokeWidth={active ? 2.4 : 1.8} />
      {label}
    </Link>
  );
}

/** Phone navigation. The laptop sidebar (SideNav) replaces it from 768px up. */
export function BottomNav() {
  const pathname = usePathname();
  const hidden = useScrollingDown();
  // Solid white lifted by a soft shadow, so what scrolls behind never muddies the labels.
  const surface = "rounded-full bg-surface shadow-[0_6px_28px_rgb(0_0_0/0.12)]";

  return (
    <nav
      aria-label="Main"
      className={`fixed inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-20 transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none md:hidden ${
        hidden ? "pointer-events-none translate-y-[calc(100%+1.5rem)] opacity-0" : "opacity-100"
      }`}
    >
      <div className="mx-auto flex max-w-md gap-3 px-4">
        <ul className={`flex h-18 flex-1 ${surface}`}>
          {PILL_ITEMS.map((item) => (
            <li key={item.href} className="flex-1">
              <NavLink item={item} active={item.isActive(pathname)} />
            </li>
          ))}
        </ul>
        <div className={`size-18 shrink-0 ${surface}`}>
          <NavLink item={SEARCH_ITEM} active={SEARCH_ITEM.isActive(pathname)} />
        </div>
      </div>
    </nav>
  );
}
