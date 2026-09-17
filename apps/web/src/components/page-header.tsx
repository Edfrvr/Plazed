export function PageHeader({ title }: { title: string }) {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-surface pt-[env(safe-area-inset-top)]">
      <h1 className="flex h-14 items-center px-4 text-xl font-bold tracking-tight">{title}</h1>
    </header>
  );
}
