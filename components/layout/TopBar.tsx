type TopBarProps = {
  title: string;
};

export function TopBar({ title }: TopBarProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-border/80 bg-background/90 px-4 py-4 backdrop-blur sm:px-8 sm:py-5 lg:px-10">
      <p className="text-sm font-medium text-muted">75 Hard Challenge</p>
      <h1 className="mt-1 text-2xl font-bold tracking-normal text-foreground">
        {title}
      </h1>
    </header>
  );
}
