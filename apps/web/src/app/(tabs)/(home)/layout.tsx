import { HomeTabs } from "@/components/home-tabs";

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-surface pt-[env(safe-area-inset-top)]">
        <div className="flex h-12 items-center px-4">
          <span className="text-2xl font-bold tracking-tight text-brand">Plazed</span>
        </div>
        <HomeTabs />
      </header>
      <main>{children}</main>
    </>
  );
}
