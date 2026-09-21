import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CloseSignIn } from "@/components/signin/close-sign-in";

export const metadata: Metadata = { title: "Sign in" };

/**
 * The first sign-in screen, from Edward's reference (2026-09-20): the artwork
 * on Plazed red, a large line of copy, then Create account and I have an
 * account. People reach it by tapping something that needs an account
 * (ordering, Favourites, messaging), so it closes back to where they were.
 * D15: on the web nothing is walled off until that moment.
 */
export default function SignInPage() {
  return (
    <main className="flex min-h-dvh flex-col bg-brand px-6 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-white">
      <CloseSignIn />

      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center gap-10">
        <Image
          src="/brand/icon.svg"
          alt=""
          width={280}
          height={280}
          priority
          className="w-[min(58vw,260px)]"
        />
        <h1 className="text-center text-[2.4rem] leading-[1.06] font-bold tracking-tight">
          Order from your favourite businesses in one app
        </h1>
      </div>

      <div className="mx-auto flex w-full max-w-sm flex-col gap-3">
        <Link
          href="/signin/create"
          className="flex min-h-13 items-center justify-center rounded-full bg-white px-6 text-[17px] font-semibold text-brand"
        >
          Create account
        </Link>
        <Link
          href="/signin/login"
          className="flex min-h-13 items-center justify-center rounded-full border border-white/70 px-6 text-[17px] font-semibold text-white"
        >
          I have an account
        </Link>
      </div>
    </main>
  );
}
