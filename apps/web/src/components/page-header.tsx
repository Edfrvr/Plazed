export function PageHeader({ title }: { title: string }) {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-surface pt-[env(safe-area-inset-top)] md:top-16 md:pt-0">
      <h1 className="flex h-14 items-center px-4 text-xl font-bold tracking-tight md:px-0">
        {title}
      </h1>
    </header>
  );
}
