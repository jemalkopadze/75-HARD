import { AppShell } from "@/components/layout/AppShell";
import { OverallProgressCard } from "@/components/progress/OverallProgressCard";
import { ProgressStatCard } from "@/components/progress/ProgressStatCard";
import { WeightTrackingCard } from "@/components/progress/WeightTrackingCard";
import { Card } from "@/components/ui/Card";
import { getProgressData } from "@/lib/progress";

function isNextRedirect(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    String((error as { digest?: unknown }).digest).startsWith("NEXT_REDIRECT")
  );
}

export default async function ProgressPage() {
  let progress;

  try {
    progress = await getProgressData();
  } catch (error) {
    if (isNextRedirect(error)) {
      throw error;
    }

    return (
      <AppShell title="Progress">
        <section className="mx-auto flex w-full max-w-md flex-col gap-5 lg:mx-0 lg:max-w-xl">
          <Card className="space-y-3 border-red-500/30 bg-red-500/10">
            <h1 className="text-2xl font-bold tracking-normal text-foreground">
              Progress unavailable
            </h1>
            <p className="text-sm leading-6 text-red-200">
              {error instanceof Error
                ? error.message
                : "Could not load progress data."}
            </p>
          </Card>
        </section>
      </AppShell>
    );
  }

  return (
    <AppShell title="Progress">
      <section className="mx-auto flex w-full max-w-md flex-col gap-5 lg:mx-0 lg:max-w-xl">
        <OverallProgressCard percent={progress.overallPercent} />

        <div className="grid grid-cols-1 gap-3">
          {progress.stats.map((stat) => (
            <ProgressStatCard key={stat.label} stat={stat} />
          ))}
        </div>

        <WeightTrackingCard weight={progress.weight} />
      </section>
    </AppShell>
  );
}
