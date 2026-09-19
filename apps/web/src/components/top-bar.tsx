"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TOP_ITEMS } from "./nav-items";
import { Wordmark } from "./wordmark";

/** Laptop top bar: the logo, search in the middle, Orders and Profile at the right. */
export function TopBar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 hidden border-b border-line bg-surface md:block">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-6 px-6">
        <div className="w-48 shrink-0 px-3 lg:w-56">
          <Link href="/" className="inline-flex min-h-11 items-center">
            <Wordmark className="text-2xl" />
          </Link>
        </div>

        <Form action="/search" role="search" className="flex-1">
          <label className="mx-auto flex h-11 max-w-xl items-center gap-2 rounded-full bg-cream px-4 text-muted focus-within:ring-2 focus-within:ring-ink/15">
            <Search aria-hidden className="size-5 shrink-0" />
            <span className="sr-only">Search</span>
            <input
              type="search"
              name="q"
              placeholder="Search food and businesses"
              className="h-full w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-muted"
            />
          </label>
        </Form>

        <nav aria-label="Main" className="flex shrink-0 gap-2">
          {TOP_ITEMS.map(({ href, label, icon: Icon, isActive }) => {
            const active = isActive(pathname);
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                title={label}
                className={`flex size-11 items-center justify-center rounded-full ${
                  active ? "bg-cream text-brand" : "text-muted"
                }`}
              >
                <Icon aria-hidden className="size-6" strokeWidth={active ? 2.4 : 1.8} />
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
