import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import type { Rule } from "@/data/rules";

type RuleDesktopCardProps = {
  rule: Rule;
};

const accentClassNames: Record<Rule["tone"], string> = {
  purple: "bg-primary/15 text-primary shadow-primary/20",
  blue: "bg-accent-blue/15 text-accent-blue shadow-accent-blue/20",
  green: "bg-accent-green/15 text-accent-green shadow-accent-green/20",
  pink: "bg-accent-pink/15 text-accent-pink shadow-accent-pink/20",
  cyan: "bg-accent-cyan/15 text-accent-cyan shadow-accent-cyan/20",
  orange: "bg-accent-orange/15 text-accent-orange shadow-accent-orange/20",
};

const footerTextClassNames: Record<Rule["tone"], string> = {
  purple: "text-primary",
  blue: "text-accent-blue",
  green: "text-accent-green",
  pink: "text-accent-pink",
  cyan: "text-accent-cyan",
  orange: "text-accent-orange",
};

export function RuleDesktopCard({ rule }: RuleDesktopCardProps) {
  const Icon = rule.icon;

  return (
    <Link
      href={rule.href}
      className="flex min-h-80 flex-col rounded-2xl border border-border bg-card p-6 shadow-2xl shadow-black/20 transition hover:border-primary/50"
    >
      <div className="flex items-start justify-between gap-4">
        <div
          className={`flex size-14 items-center justify-center rounded-2xl shadow-lg ${accentClassNames[rule.tone]}`}
        >
          <Icon className="size-7" aria-hidden="true" />
        </div>
        <p className="rounded-2xl border border-border px-3 py-1 text-sm font-bold text-muted">
          Rule {rule.number}
        </p>
      </div>

      <h2 className="mt-5 text-2xl font-bold tracking-normal text-foreground">
        {rule.title}
      </h2>

      <ul className="mt-5 flex-1 space-y-3">
        {rule.checklist.slice(0, 4).map((item) => (
          <li key={item} className="flex gap-3 text-sm leading-6 text-muted">
            <Check className="mt-1 size-4 shrink-0 text-accent-green" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <div
        className={`mt-6 flex items-center justify-between border-t border-border pt-4 text-sm font-bold ${footerTextClassNames[rule.tone]}`}
      >
        View rule details
        <ChevronRight className="size-5" aria-hidden="true" />
      </div>
    </Link>
  );
}
