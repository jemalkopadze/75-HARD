import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";

export default function HomeLoading() {
  return (
    <AppShell title="Home">
      <section className="mx-auto flex w-full max-w-md flex-col gap-5 lg:mx-0 lg:max-w-xl">
        <Card className="space-y-4">
          <p className="text-sm font-semibold text-muted">Loading dashboard...</p>
          <div className="mx-auto size-48 animate-pulse rounded-full bg-white/[0.04]" />
          <div className="h-4 animate-pulse rounded-full bg-white/[0.04]" />
        </Card>
      </section>
    </AppShell>
  );
}
