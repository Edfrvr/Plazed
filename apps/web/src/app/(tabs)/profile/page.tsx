import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { readablePhone } from "@plazed/core";
import { ProfileMenu } from "@/components/profile/profile-menu";
import { currentAccount } from "@/lib/session";

export const metadata: Metadata = { title: "Profile" };

/** MU in a circle, as in Edward's reference. Nothing to upload and nothing to store. */
function initials(name: string | null, phone: string): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return phone.slice(-2);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words.at(-1)?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

/** "Joined Sep 2026". */
function joined(at: Date): string {
  return at.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}

/**
 * Profile, from Edward's reference (2026-09-21): the avatar, the name, the
 * joined date, two buttons, and a hamburger at the top right that pulls the
 * Menu up from the bottom.
 *
 * Three things from his reference are not here yet, because they are not data we
 * hold and one of them reverses a decision made the same day:
 *
 * - **`@username`** would reverse D17, which says `@names` belong to businesses
 *   only so that `plazed.store/@name` keeps meaning "a business" (D8). Shared
 *   business links are the product, so this is not a field to add quietly.
 * - **A followers count** needs a way for one person to follow another, which
 *   does not exist. Favourites is a customer following a business, which is a
 *   different thing and already built.
 * - **Location** is not a column, and under Ghana's Data Protection Act (O5)
 *   storing where somebody lives needs a reason on the screen that asks for it.
 *
 * Nothing invented in their place: the product rule is that everything looks
 * real, and a made up handle or a meaningless "0 followers" is the opposite.
 */
export default async function ProfilePage() {
  const account = await currentAccount();

  if (!account) {
    return (
      <div className="px-4 py-8 md:px-0">
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="mt-2 text-muted">
          Sign in to keep your orders and favourites on any phone.
        </p>
        <Link
          href="/signin"
          className="mt-6 flex min-h-14 max-w-sm items-center justify-center rounded-full bg-brand text-[17px] font-semibold text-white"
        >
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="px-4 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-8 md:px-0 md:pt-4">
      <div className="flex items-start justify-between">
        <h1 className="flex h-11 items-center text-2xl font-bold tracking-tight">Profile</h1>
        <ProfileMenu />
      </div>

      <div className="mt-4 flex items-center gap-4">
        <span
          aria-hidden
          className="flex size-20 shrink-0 items-center justify-center rounded-full bg-cream text-2xl font-semibold text-ink"
        >
          {initials(account.name, account.phone)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-xl font-semibold tracking-tight">
            {account.name ?? readablePhone(account.phone)}
          </p>
          {account.name ? (
            <p className="mt-0.5 truncate text-muted">{readablePhone(account.phone)}</p>
          ) : null}
        </div>
      </div>

      <p className="mt-4 flex items-center gap-2 text-muted">
        <CalendarDays aria-hidden className="size-4" />
        Joined {joined(account.createdAt)}
      </p>

      {/*
        Edit profile alone. Edward's reference had Share beside it, but P10
        settled that customers have no username, so a customer profile is an
        account and not a page: there is nothing to send anyone. Share lives on
        the business page, where there is a real link to share.
      */}
      <div className="mt-6 max-w-md">
        <span className="flex min-h-12 items-center justify-center rounded-full bg-cream text-[15px] font-semibold">
          Edit profile
        </span>
      </div>
    </div>
  );
}
