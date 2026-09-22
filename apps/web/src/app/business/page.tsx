import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, Plus } from "lucide-react";
import { businessesOwnedBy } from "@plazed/db";
import { currentAccount } from "@/lib/session";

export const metadata: Metadata = { title: "My business" };

export default async function MyBusinessPage() {
  const account = await currentAccount();
  if (!account) {
    return (
      <main className="mx-auto min-h-dvh max-w-md px-5 py-10">
        <h1 className="text-2xl font-bold tracking-tight">Sell on Plazed</h1>
        <p className="mt-2 text-muted">Sign in to set up your business.</p>
        <Link
          href="/signin"
          className="mt-6 flex min-h-14 items-center justify-center rounded-full bg-brand text-[17px] font-semibold text-white"
        >
          Sign in
        </Link>
      </main>
    );
  }

  const businesses = await businessesOwnedBy(account.id);

  return (
    <main className="mx-auto min-h-dvh max-w-md px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))]">
      <div className="flex items-center">
        <Link
          href="/profile"
          aria-label="Back"
          className="flex size-11 items-center justify-center rounded-full bg-cream"
        >
          <ChevronLeft aria-hidden className="size-5" />
        </Link>
      </div>

      <h1 className="mt-4 text-[2rem] leading-[1.1] font-bold tracking-tight">My business</h1>

      {businesses.length === 0 ? (
        <>
          <p className="mt-2 text-[15px] leading-snug text-muted">
            Put your food on Plazed and take orders on your own link. Customers pay you directly.
          </p>
          <Link
            href="/business/new"
            className="mt-8 flex min-h-14 items-center justify-center gap-2 rounded-full bg-brand text-[17px] font-semibold text-white"
          >
            <Plus aria-hidden className="size-5" />
            Create a business
          </Link>
        </>
      ) : (
        <>
          <ul className="mt-6 flex flex-col gap-3">
            {businesses.map((business) => (
              <li key={business.id}>
                <div className="rounded-2xl bg-cream px-4 py-4">
                  <p className="text-[17px] font-semibold">{business.name}</p>
                  <p className="mt-0.5 text-[15px] text-muted">
                    plazed.store/@{business.username}
                  </p>
                  <p className="mt-2 text-[13px] font-semibold text-brand">
                    {business.publishedAt ? "Open" : "Not open yet"}
                  </p>
                  <p className="mt-2 text-[13px] leading-snug text-muted">
                    {business.publishedAt
                      ? "Customers can order from you."
                      : "Add your menu next, then open when you are ready."}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <Link
            href="/business/new"
            className="mt-6 flex min-h-14 items-center justify-center gap-2 rounded-full bg-cream text-[17px] font-semibold"
          >
            <Plus aria-hidden className="size-5" />
            Another business
          </Link>
        </>
      )}
    </main>
  );
}
