import { FAQPreviewCard } from "@/components/rules/FAQPreviewCard";
import { ReminderCard } from "@/components/rules/ReminderCard";
import { RuleDesktopCard } from "@/components/rules/RuleDesktopCard";
import { RuleListItem } from "@/components/rules/RuleListItem";
import { RulesIntroCard } from "@/components/rules/RulesIntroCard";
import { AppShell } from "@/components/layout/AppShell";
import { rules } from "@/data/rules";

export default function RulesPage() {
  return (
    <AppShell title="Rules">
      <section className="mx-auto flex w-full max-w-md flex-col gap-5 lg:hidden">
        <RulesIntroCard />

        <div className="space-y-3">
          {rules.map((rule) => (
            <RuleListItem key={rule.href} rule={rule} />
          ))}
        </div>

        <FAQPreviewCard />
        <ReminderCard />
      </section>

      <section className="hidden w-full max-w-6xl flex-col gap-8 lg:block">
        <header className="mb-8">
          <p className="text-sm font-bold uppercase tracking-normal text-primary">
            Rules
          </p>
          <h1 className="mt-3 text-5xl font-bold tracking-normal text-foreground">
            THE 6 RULES OF 75 HARD
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">
            Simple rules. Not easy. But simple.
          </p>
        </header>

        <div className="lg:grid lg:grid-cols-2 lg:gap-5 xl:grid-cols-3">
          {rules.map((rule) => (
            <RuleDesktopCard key={rule.href} rule={rule} />
          ))}
        </div>

        <div className="mt-8">
          <h2 className="mb-4 text-2xl font-bold tracking-normal text-foreground">
            FAQ
          </h2>
          <FAQPreviewCard />
        </div>

        <div className="mt-8 rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-red-200 shadow-2xl shadow-black/20">
          <p className="text-sm font-bold uppercase tracking-normal text-red-300">
            Warning
          </p>
          <p className="mt-2 text-xl font-bold tracking-normal">
            Miss any task and you start over from Day 1.
          </p>
        </div>
      </section>
    </AppShell>
  );
}
