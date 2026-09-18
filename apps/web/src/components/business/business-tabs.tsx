"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function BusinessTabs({ handle }: { handle: string }) {
  const pathname = usePathname();
  const base = `/${handle}`;
  const tabs = [
    { href: base, label: "Menu" },
    { href: `${base}/posts`, label: "Posts" },
  ];

  return (
    <nav aria-label="Business" className="flex border-b border-line">
      {tabs.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`relative flex min-h-11 flex-1 items-center justify-center text-[15px] md:min-h-14 md:flex-none md:px-6 ${
              active ? "font-semibold text-ink" : "font-medium text-muted"
            }`}
          >
            {label}
            {active && (
              <span
                aria-hidden
                className="absolute inset-x-8 bottom-0 h-0.5 rounded-full bg-brand md:inset-x-6"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
