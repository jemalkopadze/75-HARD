import { Card } from "@/components/ui/Card";
import type { ProgressStat } from "@/lib/progress";

type ProgressStatCardProps = {
  stat: ProgressStat;
};

const accentClassNames: Record<ProgressStat["accent"], string> = {
  purple: "bg-primary text-primary",
  blue: "bg-accent-blue text-accent-blue",
  pink: "bg-accent-pink text-accent-pink",
  cyan: "bg-accent-cyan text-accent-cyan",
};

export function ProgressStatCard({ stat }: ProgressStatCardProps) {
  const [barColor, textColor] = accentClassNames[stat.accent].split(" ");

  return (
    <Card className="space-y-4 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-base font-bold text-foreground">{stat.label}</p>
          <p className="mt-1 text-sm font-medium text-muted">{stat.value}</p>
        </div>
        <p className={`text-lg font-bold tracking-normal ${textColor}`}>
          {stat.percent}%
        </p>
      </div>
      <div
        className="h-3 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-valuenow={stat.percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full ${barColor}`}
          style={{ width: `${stat.percent}%` }}
        />
      </div>
    </Card>
  );
}
