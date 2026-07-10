import { CalendarGrid } from "@/components/calendar/CalendarGrid";
import { CalendarStats } from "@/components/calendar/CalendarStats";
import { RestartCard } from "@/components/calendar/RestartCard";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { getCalendarData } from "@/lib/calendar";

function isNextRedirect(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    String((error as { digest?: unknown }).digest).startsWith("NEXT_REDIRECT")
  );
}

export default async function CalendarPage() {
  let calendar;

  try {
    calendar = await getCalendarData();
  } catch (error) {
    if (isNextRedirect(error)) {
      throw error;
    }

    return (
      <AppShell title="Calendar">
        <section className="mx-auto flex w-full max-w-md flex-col gap-5 lg:mx-0 lg:max-w-xl">
          <Card className="space-y-3 border-red-500/30 bg-red-500/10">
            <h1 className="text-2xl font-bold tracking-normal text-foreground">
              Calendar unavailable
            </h1>
            <p className="text-sm leading-6 text-red-200">
              {error instanceof Error
                ? error.message
                : "Could not load calendar data."}
            </p>
          </Card>
        </section>
      </AppShell>
    );
  }

  return (
    <AppShell title="Calendar">
      <section className="mx-auto flex w-full max-w-md flex-col gap-5 lg:mx-0 lg:max-w-xl">
        <CalendarGrid
          monthLabel={calendar.monthLabel}
          days={calendar.days}
        />
        <CalendarStats stats={calendar.stats} />
        <RestartCard restartCount={calendar.restartCount} />
      </section>
    </AppShell>
  );
}
