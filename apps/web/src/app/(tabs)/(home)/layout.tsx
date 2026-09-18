import { HomeTabs } from "@/components/home-tabs";
import { Wordmark } from "@/components/wordmark";

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-surface pt-[env(safe-area-inset-top)] md:pt-0">
        {/* The wordmark lives in the sidebar from 768px up. */}
        <div className="flex h-12 items-center px-4 md:hidden">
          <Wordmark className="text-xl" />
        </div>
        <HomeTabs />
      </header>
      <main>{children}</main>
    </>
  );
}
