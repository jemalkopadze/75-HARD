import { Bell } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { CompleteDayButton } from "@/components/dashboard/CompleteDayButton";
import { DayProgressRing } from "@/components/dashboard/DayProgressRing";
import { ProgressPhotoUpload } from "@/components/dashboard/ProgressPhotoUpload";
import { StreakCard } from "@/components/dashboard/StreakCard";
import { TaskChecklist } from "@/components/dashboard/TaskChecklist";
import { Card } from "@/components/ui/Card";
import { getDashboardData } from "@/lib/challenge";

function isNextRedirect(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    String((error as { digest?: unknown }).digest).startsWith("NEXT_REDIRECT")
  );
}

export default async function Home() {
  let dashboard;

  try {
    dashboard = await getDashboardData();
  } catch (error) {
    if (isNextRedirect(error)) {
      throw error;
    }

    return (
      <AppShell title="Home">
        <section className="mx-auto flex w-full max-w-md flex-col gap-5 lg:mx-0 lg:max-w-xl">
          <Card className="space-y-3 border-red-500/30 bg-red-500/10">
            <h1 className="text-2xl font-bold tracking-normal text-foreground">
              Dashboard unavailable
            </h1>
            <p className="text-sm leading-6 text-red-200">
              {error instanceof Error
                ? error.message
                : "Could not load challenge data."}
            </p>
          </Card>
        </section>
      </AppShell>
    );
  }

  return (
    <AppShell title="Home">
      <section className="mx-auto flex w-full max-w-md flex-col gap-5 lg:mx-0 lg:max-w-xl">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-normal text-foreground">
              75 HARD
            </h1>
            <p className="mt-2 text-base leading-7 text-muted">
              {dashboard.subtitle}
            </p>
          </div>
          <button
            className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-border bg-card text-foreground"
            type="button"
            aria-label="Notifications"
          >
            <Bell className="size-5" aria-hidden="true" />
          </button>
        </header>

        <div className="rounded-2xl border border-border/80 bg-card/95 p-6 text-center shadow-2xl shadow-black/20 sm:p-7">
          <DayProgressRing
            day={dashboard.day}
            totalDays={dashboard.totalDays}
            percentComplete={dashboard.percentComplete}
          />
        </div>

        <StreakCard days={dashboard.currentStreakDays} />

        <TaskChecklist
          locked={dashboard.isTodayCompleted}
          tasks={dashboard.tasks}
        />

        <ProgressPhotoUpload
          challengeId={dashboard.challengeId}
          locked={dashboard.isTodayCompleted}
          photoUrl={dashboard.progressPhotoUrl}
        />

        <CompleteDayButton
          canComplete={dashboard.canCompleteDay}
          isCompleted={dashboard.isTodayCompleted}
        />
      </section>
    </AppShell>
  );
}
