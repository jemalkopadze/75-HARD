import { AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/Card";

export function ReminderCard() {
  return (
    <Card className="flex items-start gap-4 border-primary/30">
      <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent-orange/15 text-accent-orange shadow-lg shadow-accent-orange/20">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </div>
      <div>
        <p className="text-sm font-bold uppercase tracking-normal text-primary">
          Reminder
        </p>
        <p className="mt-2 text-base font-semibold leading-7 text-foreground">
          Miss any task and you start over from Day 1.
        </p>
      </div>
    </Card>
  );
}
