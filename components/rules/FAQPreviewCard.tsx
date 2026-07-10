import { CircleHelp } from "lucide-react";
import { Card } from "@/components/ui/Card";

export function FAQPreviewCard() {
  return (
    <Card className="flex items-center gap-4">
      <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent-cyan/15 text-accent-cyan shadow-lg shadow-accent-cyan/20">
        <CircleHelp className="size-6" aria-hidden="true" />
      </div>
      <div>
        <p className="text-sm font-medium text-muted">FAQ</p>
        <p className="text-lg font-bold tracking-normal text-foreground">
          Common questions answered
        </p>
      </div>
    </Card>
  );
}
