import Link from "next/link";
import { Target } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { DailyChallengeSettingsData } from "@/lib/settings";

type DailyChallengeCardProps = {
  challenge: DailyChallengeSettingsData | null;
};

export function DailyChallengeCard({ challenge }: DailyChallengeCardProps) {
  return (
    <Card className="space-y-5">
      <div className="flex items-center gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent-green/15 text-accent-green">
          <Target className="size-6" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg font-bold tracking-normal text-foreground">
            Daily Challenge
          </h2>
          <p className="text-sm text-muted">
            Track your active 75 Hard journey.
          </p>
        </div>
      </div>

      {!challenge ? (
        <div className="space-y-4">
          <p className="text-sm font-semibold text-foreground">
            No active challenge yet
          </p>
          <Link
            className="flex w-full items-center justify-center rounded-2xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition hover:brightness-110"
            href="/"
          >
            Start Challenge
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm text-muted">Current day</p>
              <p className="text-xl font-bold text-foreground">
                Day {challenge.currentDay} of {challenge.totalDays}
              </p>
            </div>
            <p className="text-lg font-bold text-primary">
              {challenge.progressPercent}%
            </p>
          </div>

          <ProgressBar value={challenge.progressPercent} />

          <div className="grid grid-cols-2 gap-3">
            <Stat label="Completed days" value={challenge.completedDays} />
            <Stat label="Current streak" value={challenge.currentStreak} />
            <Stat label="Started" value={challenge.startedDate} />
            <Stat label="Status" value={challenge.status} />
            <Stat label="Restarts" value={challenge.restartCount} />
          </div>

          <Link
            className="flex w-full items-center justify-center rounded-2xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition hover:brightness-110"
            href="/"
          >
            View Dashboard
          </Link>
        </div>
      )}
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-border bg-white/[0.03] p-3">
      <p className="text-base font-bold text-foreground">{value}</p>
      <p className="mt-1 text-xs text-muted">{label}</p>
    </div>
  );
}
