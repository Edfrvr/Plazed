import { House, ReceiptText, Search, UserRound, type LucideIcon } from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  isActive: (pathname: string) => boolean;
};

export const HOME_ITEM: NavItem = {
  href: "/",
  label: "Home",
  icon: House,
  isActive: (pathname) => pathname === "/" || pathname === "/favourites",
};

export const SEARCH_ITEM: NavItem = {
  href: "/search",
  label: "Search",
  icon: Search,
  isActive: (pathname) => pathname.startsWith("/search"),
};

export const ORDERS_ITEM: NavItem = {
  href: "/orders",
  label: "Orders",
  icon: ReceiptText,
  isActive: (pathname) => pathname.startsWith("/orders"),
};

export const PROFILE_ITEM: NavItem = {
  href: "/profile",
  label: "Profile",
  icon: UserRound,
  isActive: (pathname) => pathname.startsWith("/profile"),
};

/** The phone pill holds these three; Search sits apart in its own circle. */
export const PILL_ITEMS: NavItem[] = [HOME_ITEM, ORDERS_ITEM, PROFILE_ITEM];

/** The laptop sidebar lists all four in one column. */
export const SIDE_ITEMS: NavItem[] = [HOME_ITEM, SEARCH_ITEM, ORDERS_ITEM, PROFILE_ITEM];
