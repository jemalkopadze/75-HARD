import { Card } from "@/components/ui/Card";
import type { CalendarStat } from "@/lib/calendar";

type CalendarStatsProps = {
  stats: CalendarStat[];
};

export function CalendarStats({ stats }: CalendarStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {stats.map((stat) => (
        <Card key={stat.label} className="p-4">
          <p
            className={`text-2xl font-bold tracking-normal ${
              stat.tone === "orange" ? "text-accent-orange" : "text-foreground"
            }`}
          >
            {stat.value}
          </p>
          <p className="mt-1 text-xs font-medium leading-5 text-muted">
            {stat.label}
          </p>
        </Card>
      ))}
    </div>
  );
}
