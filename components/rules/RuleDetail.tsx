import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { RuleExamples } from "@/components/rules/RuleExamples";
import { RuleWarningBox } from "@/components/rules/RuleWarningBox";
import type { Rule } from "@/data/rules";

type RuleDetailProps = {
  rule: Rule;
};

const iconToneClassNames: Record<Rule["tone"], string> = {
  purple: "bg-primary/15 text-primary shadow-primary/25",
  blue: "bg-accent-blue/15 text-accent-blue shadow-accent-blue/25",
  green: "bg-accent-green/15 text-accent-green shadow-accent-green/25",
  pink: "bg-accent-pink/15 text-accent-pink shadow-accent-pink/25",
  cyan: "bg-accent-cyan/15 text-accent-cyan shadow-accent-cyan/25",
  orange: "bg-accent-orange/15 text-accent-orange shadow-accent-orange/25",
};

export function RuleDetail({ rule }: RuleDetailProps) {
  const Icon = rule.icon;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5 lg:mx-0 lg:max-w-xl">
      <Link
        href="/rules"
        className="inline-flex w-fit items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-semibold text-muted transition hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back
      </Link>

      <Card className="space-y-5">
        <div
          className={`flex size-20 items-center justify-center rounded-2xl shadow-xl ${iconToneClassNames[rule.tone]}`}
        >
          <Icon className="size-10" aria-hidden="true" />
        </div>

        <div>
          <p className="text-sm font-bold uppercase tracking-normal text-primary">
            Rule {rule.number}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-normal text-foreground">
            {rule.title}
          </h1>
          <p className="mt-3 text-base leading-7 text-muted">
            {rule.description}
          </p>
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-lg font-bold tracking-normal text-foreground">
          Checklist
        </h2>
        <ul className="space-y-3">
          {rule.checklist.map((item) => (
            <li key={item} className="flex gap-3 text-sm leading-6 text-foreground">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-green/15 text-accent-green">
                <Check className="size-4" aria-hidden="true" />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </Card>

      <RuleExamples examples={rule.examples} />

      {rule.warning ? <RuleWarningBox warning={rule.warning} /> : null}
    </div>
  );
}
