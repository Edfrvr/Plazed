import { BottomNav } from "@/components/bottom-nav";
import { SideNav } from "@/components/side-nav";

export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="mx-auto flex w-full max-w-[1280px] md:gap-6 md:px-6">
        <SideNav />
        <div className="mx-auto min-h-dvh w-full min-w-0 max-w-md pb-[calc(6rem+env(safe-area-inset-bottom))] md:max-w-none md:pb-10">
          {children}
        </div>
      </div>
      <BottomNav />
    </>
  );
}
