import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { redirect } from "next/navigation";
import { CreateBusinessForm } from "@/components/business-setup/create-form";
import { currentAccount } from "@/lib/session";

export const metadata: Metadata = { title: "Create a business" };

export default async function NewBusinessPage() {
  // Somebody has to own it (P11), so there is nothing to show a stranger.
  const account = await currentAccount();
  if (!account) redirect("/signin");

  return (
    <main className="mx-auto min-h-dvh max-w-md px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))]">
      <div className="flex items-center">
        <Link
          href="/business"
          aria-label="Back"
          className="flex size-11 items-center justify-center rounded-full bg-cream"
        >
          <ChevronLeft aria-hidden className="size-5" />
        </Link>
      </div>

      <h1 className="mt-4 text-[2rem] leading-[1.1] font-bold tracking-tight">
        Set up your business
      </h1>
      <p className="mt-2 text-[15px] leading-snug text-muted">
        Four things to start. You can fill in the rest later.
      </p>

      <div className="mt-8">
        <CreateBusinessForm />
      </div>
    </main>
  );
}
