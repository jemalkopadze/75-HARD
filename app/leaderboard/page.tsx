import { AppShell } from "@/components/layout/AppShell";
import { LeaderboardList } from "@/components/leaderboard/LeaderboardList";
import { UserRankCard } from "@/components/leaderboard/UserRankCard";
import { Card } from "@/components/ui/Card";
import { getLeaderboardData } from "@/lib/leaderboard";

function isNextRedirect(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    String((error as { digest?: unknown }).digest).startsWith("NEXT_REDIRECT")
  );
}

export default async function LeaderboardPage() {
  let leaderboard;

  try {
    leaderboard = await getLeaderboardData();
  } catch (error) {
    if (isNextRedirect(error)) {
      throw error;
    }

    return (
      <AppShell title="Leaderboard">
        <section className="mx-auto flex w-full max-w-md flex-col gap-5 lg:mx-0 lg:max-w-xl">
          <Card className="space-y-3 border-red-500/30 bg-red-500/10">
            <h1 className="text-2xl font-bold tracking-normal text-foreground">
              Could not load leaderboard.
            </h1>
            <p className="text-sm leading-6 text-red-200">
              {error instanceof Error
                ? error.message
                : "Could not load leaderboard."}
            </p>
          </Card>
        </section>
      </AppShell>
    );
  }

  return (
    <AppShell title="Leaderboard">
      <section className="mx-auto flex w-full max-w-md flex-col gap-5 lg:mx-0 lg:max-w-xl">
        <header>
          <h1 className="text-4xl font-bold tracking-normal text-foreground">
            Leaderboard
          </h1>
          <p className="mt-2 text-base leading-7 text-muted">
            Compete through consistency.
          </p>
        </header>

        <UserRankCard entry={leaderboard.currentUserEntry} />

        <div className="flex gap-2 overflow-x-auto">
          <span className="rounded-full bg-primary px-4 py-2 text-sm font-bold text-white">
            Global
          </span>
          <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-muted">
            Friends Coming Soon
          </span>
          <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-muted">
            Completed Coming Soon
          </span>
        </div>

        <LeaderboardList entries={leaderboard.entries} />
      </section>
    </AppShell>
  );
}
