import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { CalendarDay } from "@/lib/calendar";

type CalendarGridProps = {
  monthLabel: string;
  days: CalendarDay[];
};

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function CalendarGrid({ monthLabel, days }: CalendarGridProps) {
  return (
    <Card className="space-y-5">
      <div className="flex items-center justify-between">
        <button
          className="flex size-10 items-center justify-center rounded-2xl border border-border text-muted"
          type="button"
          aria-label="Previous month"
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <h2 className="text-xl font-bold tracking-normal text-foreground">
          {monthLabel}
        </h2>
        <button
          className="flex size-10 items-center justify-center rounded-2xl border border-border text-muted"
          type="button"
          aria-label="Next month"
        >
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2 text-center">
        {weekDays.map((day) => (
          <div key={day} className="py-2 text-xs font-semibold text-muted">
            {day}
          </div>
        ))}
        {days.map((day) => (
          <div
            key={day.key}
            className="flex aspect-square items-center justify-center"
          >
            <div
              className={`relative flex size-10 items-center justify-center rounded-full text-sm font-semibold ${
                day.isSelected
                  ? "bg-primary text-white shadow-lg shadow-primary/25"
                  : day.isFailed
                    ? "bg-red-500/10 text-red-200"
                    : day.isCompleted
                      ? "border border-accent-green/40 bg-accent-green/10 text-accent-green"
                    : day.isCurrentMonth
                    ? "text-foreground"
                    : "text-muted/40"
              }`}
            >
              {day.date}
              {day.isCompleted ? (
                <span className="absolute bottom-1 size-1.5 rounded-full bg-accent-green" />
              ) : null}
              {day.isFailed ? (
                <span className="absolute bottom-1 size-1.5 rounded-full bg-red-400" />
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
