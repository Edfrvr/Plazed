import type { Metadata } from "next";
import Link from "next/link";
import { readablePhone } from "@plazed/core";
import { PageHeader } from "@/components/page-header";
import { SignOutButton } from "@/components/profile/sign-out-button";
import { currentAccount } from "@/lib/session";

export const metadata: Metadata = { title: "Profile" };

/**
 * The smallest thing that lets an account be left.
 *
 * **This is not the Profile screen.** Edward defines layouts and has not given
 * this one, so nothing here is a design decision: it shows who you are signed in
 * as and lets you sign out, because without that there is no way to test signing
 * in twice. Everything a real Profile needs (orders, addresses, payment, help,
 * the email for receipts from D16) is waiting on his layout.
 */
export default async function ProfilePage() {
  const account = await currentAccount();

  return (
    <>
      <PageHeader title="Profile" />
      <div className="px-4 py-6 md:px-0">
        {account ? (
          <>
            <p className="text-xl font-semibold tracking-tight">
              {account.name ?? readablePhone(account.phone)}
            </p>
            {account.name ? (
              <p className="mt-1 text-muted">{readablePhone(account.phone)}</p>
            ) : null}
            <div className="mt-8 max-w-sm">
              <SignOutButton />
            </div>
          </>
        ) : (
          <>
            <p className="text-muted">Sign in to see your orders and favourites on any phone.</p>
            <Link
              href="/signin"
              className="mt-6 flex min-h-14 max-w-sm items-center justify-center rounded-full bg-brand text-[17px] font-semibold text-white"
            >
              Sign in
            </Link>
          </>
        )}
      </div>
    </>
  );
}
