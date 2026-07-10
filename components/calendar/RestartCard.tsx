import { RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/Card";

type RestartCardProps = {
  restartCount: number;
};

export function RestartCard({ restartCount }: RestartCardProps) {
  return (
    <Card className="flex items-center gap-4">
      <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent-orange/15 text-accent-orange">
        <RotateCcw className="size-6" aria-hidden="true" />
      </div>
      <div>
        <p className="text-sm font-medium text-muted">Restarts</p>
        <p className="text-2xl font-bold tracking-normal text-foreground">
          {restartCount} times
        </p>
        <p className="mt-1 text-sm text-muted">Keep going strong!</p>
      </div>
    </Card>
  );
}
