import { Flame } from "lucide-react";
import { Card } from "@/components/ui/Card";

type StreakCardProps = {
  days: number;
};

export function StreakCard({ days }: StreakCardProps) {
  return (
    <Card className="flex items-center gap-4">
      <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent-orange/15 text-accent-orange">
        <Flame className="size-6" aria-hidden="true" />
      </div>
      <div>
        <p className="text-sm font-medium text-muted">Current streak</p>
        <p className="text-2xl font-bold tracking-normal text-foreground">
          {days} days
        </p>
      </div>
    </Card>
  );
}
