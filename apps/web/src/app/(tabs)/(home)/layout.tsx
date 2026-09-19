import { HomeTabs } from "@/components/home-tabs";
import { Wordmark } from "@/components/wordmark";

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-cream pt-[env(safe-area-inset-top)] md:bg-surface md:pt-0">
        {/* The wordmark lives in the sidebar from 768px up. */}
        <div className="flex h-16 items-center px-4 md:hidden">
          <Wordmark className="text-3xl" />
        </div>
        <HomeTabs />
      </header>
      <main>{children}</main>
    </>
  );
}
