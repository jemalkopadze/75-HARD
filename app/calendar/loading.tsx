import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";

export default function CalendarLoading() {
  return (
    <AppShell title="Calendar">
      <section className="mx-auto flex w-full max-w-md flex-col gap-5 lg:mx-0 lg:max-w-xl">
        <Card className="space-y-4">
          <p className="text-sm font-semibold text-muted">Loading calendar...</p>
          <div className="h-64 animate-pulse rounded-2xl bg-white/[0.04]" />
        </Card>
      </section>
    </AppShell>
  );
}
