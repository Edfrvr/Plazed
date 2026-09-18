"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, ReceiptText, Search, UserRound, type LucideIcon } from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  isActive: (pathname: string) => boolean;
};

// Home, Orders and Profile share the floating pill. Search sits apart in its
// own circle, so the one action that is not a tab reads as its own button.
const PILL_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Home",
    icon: House,
    isActive: (pathname) => pathname === "/" || pathname === "/favourites",
  },
  {
    href: "/orders",
    label: "Orders",
    icon: ReceiptText,
    isActive: (pathname) => pathname.startsWith("/orders"),
  },
  {
    href: "/profile",
    label: "Profile",
    icon: UserRound,
    isActive: (pathname) => pathname.startsWith("/profile"),
  },
];

const SEARCH_ITEM: NavItem = {
  href: "/search",
  label: "Search",
  icon: Search,
  isActive: (pathname) => pathname.startsWith("/search"),
};

const LINK = "flex flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-medium";

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const { href, label, icon: Icon } = item;
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`${LINK} size-full ${active ? "text-brand" : "text-muted"}`}
    >
      <Icon aria-hidden className="size-6" strokeWidth={active ? 2.4 : 1.8} />
      {label}
    </Link>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const surface = "rounded-full border border-line bg-cream";

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-20"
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
