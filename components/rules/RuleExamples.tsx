import { Card } from "@/components/ui/Card";

type RuleExamplesProps = {
  examples: string[];
};

export function RuleExamples({ examples }: RuleExamplesProps) {
  return (
    <Card className="space-y-4">
      <h2 className="text-lg font-bold tracking-normal text-foreground">
        Examples
      </h2>
      <div className="flex flex-wrap gap-2">
        {examples.map((example) => (
          <span
            key={example}
            className="rounded-2xl border border-border bg-white/[0.03] px-3 py-2 text-sm font-semibold text-muted"
          >
            {example}
          </span>
        ))}
      </div>
    </Card>
  );
}
