"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SIDE_ITEMS } from "./nav-items";

/** Laptop sidebar, under the top bar (TopBar). Replaces the phone pill from 768px up. */
export function SideNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Home"
      className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-48 shrink-0 flex-col py-4 md:flex lg:w-56"
    >
      <ul className="flex flex-col gap-1">
        {SIDE_ITEMS.map(({ href, label, icon: Icon, isActive }) => {
          const active = isActive(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-full px-3 text-[15px] font-medium ${
                  active ? "bg-cream text-brand" : "text-muted"
                }`}
              >
                <Icon aria-hidden className="size-6" strokeWidth={active ? 2.4 : 1.8} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
