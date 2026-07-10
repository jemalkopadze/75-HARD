export type CalendarDay = {
  date: number;
  isCurrentMonth: boolean;
  isCompleted: boolean;
  isSelected: boolean;
};

export type CalendarStat = {
  label: string;
  value: string;
  tone?: "orange";
};

const completedDays = new Set(Array.from({ length: 27 }, (_, index) => index + 1));

export const mockCalendar = {
  monthLabel: "June 2025",
  selectedDay: 27,
  restartCount: 0,
  stats: [
    { label: "Days Completed", value: "27" },
    { label: "Current Streak", value: "27", tone: "orange" },
    { label: "Days Missed", value: "0" },
    { label: "Overall Progress", value: "48%" },
  ] satisfies CalendarStat[],
  days: Array.from({ length: 42 }, (_, index) => {
    const date = index < 6 ? 26 + index : index - 5;
    const isCurrentMonth = index >= 6 && date <= 30;

    return {
      date,
      isCurrentMonth,
      isCompleted: isCurrentMonth && completedDays.has(date),
      isSelected: isCurrentMonth && date === 27,
    };
  }) satisfies CalendarDay[],
};
