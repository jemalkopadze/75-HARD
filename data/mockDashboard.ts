import type { DashboardTask } from "@/components/dashboard/TaskItem";

type MockDashboard = {
  day: number;
  totalDays: number;
  percentComplete: number;
  subtitle: string;
  currentStreakDays: number;
  tasks: DashboardTask[];
};

export const mockDashboard: MockDashboard = {
  day: 27,
  totalDays: 75,
  percentComplete: 36,
  subtitle: "Discipline today, freedom tomorrow.",
  currentStreakDays: 27,
  tasks: [
    { id: 1, label: "Workout #1 (45 min)" },
    { id: 2, label: "Workout #2 (Outdoor)" },
    { id: 3, label: "Follow Diet" },
    { id: 4, label: "Drink Water 3.8 / 3.8 L" },
    { id: 5, label: "Read 10 Pages" },
    { id: 6, label: "Progress Photo" },
  ],
};
