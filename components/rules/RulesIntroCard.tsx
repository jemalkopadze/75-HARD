import { Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";

export function RulesIntroCard() {
  return (
    <Card className="space-y-4">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/15 text-primary shadow-lg shadow-primary/20">
        <Sparkles className="size-6" aria-hidden="true" />
      </div>
      <div>
        <p className="text-sm font-bold uppercase tracking-normal text-primary">
          The 6 rules of 75 Hard
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-normal text-foreground">
          Simple rules. Not easy. But simple.
        </h2>
      </div>
    </Card>
  );
}
