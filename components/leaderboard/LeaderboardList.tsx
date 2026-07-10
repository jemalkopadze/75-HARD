import { Card } from "@/components/ui/Card";
import { LeaderboardCard } from "@/components/leaderboard/LeaderboardCard";
import type { LeaderboardEntry } from "@/lib/leaderboard";

type LeaderboardListProps = {
  entries: LeaderboardEntry[];
};

export function LeaderboardList({ entries }: LeaderboardListProps) {
  if (entries.length === 0) {
    return (
      <Card>
        <p className="text-sm font-medium text-muted">
          No athletes on the leaderboard yet.
        </p>
      </Card>
    );
  }

  return (
    <ul className="space-y-3">
      {entries.map((entry) => (
        <LeaderboardCard entry={entry} key={`${entry.userId}-${entry.rank}`} />
      ))}
    </ul>
  );
}
