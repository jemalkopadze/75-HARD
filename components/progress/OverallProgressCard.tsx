import { Card } from "@/components/ui/Card";

type OverallProgressCardProps = {
  percent: number;
};

export function OverallProgressCard({ percent }: OverallProgressCardProps) {
  return (
    <Card className="space-y-5">
      <div>
        <p className="text-sm font-medium text-muted">Overall progress</p>
        <p className="mt-2 text-5xl font-bold tracking-normal text-foreground">
          {percent}%
        </p>
      </div>
      <div
        className="h-4 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${percent}%` }}
        />
      </div>
    </Card>
  );
}
