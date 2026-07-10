import { Trophy } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { LeaderboardEntry } from "@/lib/leaderboard";

type UserRankCardProps = {
  entry: LeaderboardEntry | null;
};

export function UserRankCard({ entry }: UserRankCardProps) {
  if (!entry) {
    return null;
  }

  return (
    <Card className="flex items-center justify-between gap-4 border-primary/30 bg-primary/10">
      <div>
        <p className="text-sm font-semibold text-primary">Your rank</p>
        <p className="mt-1 text-2xl font-bold text-foreground">#{entry.rank}</p>
        <p className="mt-1 text-sm text-muted">
          {entry.completedDays} days completed
        </p>
      </div>
      <div className="flex size-12 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/25">
        <Trophy className="size-6" aria-hidden="true" />
      </div>
    </Card>
  );
}
