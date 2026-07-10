import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";

export default function ProgressLoading() {
  return (
    <AppShell title="Progress">
      <section className="mx-auto flex w-full max-w-md flex-col gap-5 lg:mx-0 lg:max-w-xl">
        <Card className="space-y-4">
          <p className="text-sm font-semibold text-muted">Loading progress...</p>
          <div className="h-28 animate-pulse rounded-2xl bg-white/[0.04]" />
        </Card>
      </section>
    </AppShell>
  );
}
