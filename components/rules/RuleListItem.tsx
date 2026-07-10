import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Rule } from "@/data/rules";

type RuleListItemProps = {
  rule: Rule;
};

const iconToneClassNames: Record<Rule["tone"], string> = {
  purple: "bg-primary/15 text-primary shadow-primary/20",
  blue: "bg-accent-blue/15 text-accent-blue shadow-accent-blue/20",
  green: "bg-accent-green/15 text-accent-green shadow-accent-green/20",
  pink: "bg-accent-pink/15 text-accent-pink shadow-accent-pink/20",
  cyan: "bg-accent-cyan/15 text-accent-cyan shadow-accent-cyan/20",
  orange: "bg-accent-orange/15 text-accent-orange shadow-accent-orange/20",
};

export function RuleListItem({ rule }: RuleListItemProps) {
  const Icon = rule.icon;

  return (
    <Link
      href={rule.href}
      className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-2xl shadow-black/20 transition hover:border-primary/50"
    >
      <span
        className={`flex size-11 shrink-0 items-center justify-center rounded-2xl shadow-lg ${iconToneClassNames[rule.tone]}`}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-muted">Rule {rule.number}</p>
        <p className="truncate text-base font-bold text-foreground">
          {rule.title}
        </p>
      </div>
      <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden="true" />
    </Link>
  );
}
