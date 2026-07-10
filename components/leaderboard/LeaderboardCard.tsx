import Image from "next/image";
import { Trophy, User } from "lucide-react";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { LeaderboardEntry } from "@/lib/leaderboard";

type LeaderboardCardProps = {
  entry: LeaderboardEntry;
};

function getRankTone(rank: number) {
  if (rank === 1) {
    return "border-orange-400/50 bg-orange-400/10 text-orange-200";
  }

  if (rank === 2) {
    return "border-slate-300/40 bg-slate-300/10 text-slate-200";
  }

  if (rank === 3) {
    return "border-amber-700/50 bg-amber-700/10 text-amber-200";
  }

  return "border-border bg-white/[0.03] text-muted";
}

export function LeaderboardCard({ entry }: LeaderboardCardProps) {
  return (
    <li className={`rounded-2xl border p-4 ${getRankTone(entry.rank)}`}>
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-sm font-bold">
          {entry.rank <= 3 ? (
            <Trophy className="size-5" aria-hidden="true" />
          ) : (
            `#${entry.rank}`
          )}
        </div>
        <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-primary/15 text-primary">
          {entry.avatarUrl ? (
            <Image
              alt={`${entry.displayName} avatar`}
              className="object-cover"
              fill
              sizes="48px"
              src={entry.avatarUrl}
            />
          ) : (
            <User className="size-6" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold text-foreground">
                {entry.displayName}
              </h2>
              <p className="mt-1 text-xs font-medium text-muted">
                Day {entry.currentDay} of 75
              </p>
            </div>
            <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
              {entry.status}
            </span>
          </div>

          <ProgressBar value={entry.progressPercent} />

          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat label="Streak" value={entry.currentStreak} />
            <Stat label="Done" value={entry.completedDays} />
            <Stat label="Restarts" value={entry.restartCount} />
          </div>
        </div>
      </div>
    </li>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-black/15 p-2">
      <p className="text-sm font-bold text-foreground">{value}</p>
      <p className="mt-1 text-[11px] font-medium text-muted">{label}</p>
    </div>
  );
}
