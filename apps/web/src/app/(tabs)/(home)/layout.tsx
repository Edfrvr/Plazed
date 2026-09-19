import { HomeTabs } from "@/components/home-tabs";
import { Wordmark } from "@/components/wordmark";

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* From 768px up the top bar carries the logo and the sidebar carries the tabs. */}
      <header className="sticky top-0 z-10 border-b border-line bg-cream pt-[env(safe-area-inset-top)] md:hidden">
        <div className="flex h-16 items-center px-4">
          <Wordmark className="text-3xl" />
        </div>
        <HomeTabs />
      </header>
      <main>{children}</main>
    </>
  );
}
