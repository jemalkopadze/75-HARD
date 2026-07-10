import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ensureActiveChallengeIsCurrent } from "@/lib/challenge";
import type { DailyProgress } from "@/lib/types";

export type CalendarDay = {
  key: string;
  date: number;
  isoDate: string;
  isCurrentMonth: boolean;
  isCompleted: boolean;
  isFailed: boolean;
  isSelected: boolean;
};

export type CalendarStat = {
  label: string;
  value: string;
  tone?: "orange";
};

export type CalendarData = {
  monthLabel: string;
  restartCount: number;
  stats: CalendarStat[];
  days: CalendarDay[];
};

const TOTAL_DAYS = 75;

function getMonthLabel(date: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getChallengeDate(startDate: string, dayNumber: number) {
  const value = new Date(`${startDate}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + dayNumber - 1);

  return formatDate(value);
}

function getChallengeDay(dayNumber: number) {
  return Math.min(Math.max(dayNumber, 1), TOTAL_DAYS);
}

function getRealChallengeDay(startDate: string) {
  const start = new Date(`${startDate}T00:00:00Z`).getTime();
  const today = new Date(`${formatDate(new Date())}T00:00:00Z`).getTime();
  const dayMs = 24 * 60 * 60 * 1000;

  return getChallengeDay(Math.floor((today - start) / dayMs) + 1);
}

function calculateStreak(
  rows: Pick<DailyProgress, "day_number" | "is_completed">[],
) {
  const completedDays = rows
    .filter((row) => row.is_completed)
    .map((row) => row.day_number);
  const completedDaySet = new Set(completedDays);
  let cursor = Math.max(0, ...completedDays);
  let streak = 0;

  while (cursor > 0 && completedDaySet.has(cursor)) {
    streak += 1;
    cursor -= 1;
  }

  return streak;
}

function buildMonthDays(
  rows: Pick<
    DailyProgress,
    "day_number" | "is_completed" | "is_failed"
  >[],
  startDate: string,
  currentDay: number,
) {
  const selectedDate = getChallengeDate(startDate, currentDay);
  const currentDate = new Date(`${selectedDate}T00:00:00Z`);
  const year = currentDate.getUTCFullYear();
  const month = currentDate.getUTCMonth();
  const firstDay = new Date(Date.UTC(year, month, 1));
  const startOffset = (firstDay.getUTCDay() + 6) % 7;
  const gridStart = new Date(firstDay);
  gridStart.setUTCDate(firstDay.getUTCDate() - startOffset);
  const progressByDate = new Map(
    rows.map((row) => [getChallengeDate(startDate, row.day_number), row]),
  );

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart);
    date.setUTCDate(gridStart.getUTCDate() + index);
    const isoDate = formatDate(date);
    const progress = progressByDate.get(isoDate);

    return {
      key: isoDate,
      date: date.getUTCDate(),
      isoDate,
      isCurrentMonth: date.getUTCMonth() === month,
      isCompleted: Boolean(progress?.is_completed),
      isFailed: Boolean(progress?.is_failed),
      isSelected: isoDate === selectedDate,
    };
  });
}

export async function getCalendarData(): Promise<CalendarData> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const challenge = await ensureActiveChallengeIsCurrent(user.id);

  if (!challenge) {
    throw new Error("No active challenge found. Visit the Dashboard first.");
  }

  const { data: progressRows, error: progressError } = await supabase
    .from("daily_progress")
    .select("day_number,is_completed,is_failed")
    .eq("user_id", user.id)
    .eq("challenge_id", challenge.id)
    .order("day_number", { ascending: true });

  if (progressError) {
    throw new Error(progressError.message);
  }

  const selectedDay = Math.min(
    getChallengeDay(challenge.current_day),
    getRealChallengeDay(challenge.start_date),
  );
  const rows = progressRows ?? [];
  const visibleRows = rows.filter((row) => row.day_number <= selectedDay);
  const completedDays = visibleRows.filter((row) => row.is_completed).length;
  const missedDays = visibleRows.filter((row) => row.is_failed).length;
  const currentStreak = calculateStreak(visibleRows);
  const overallProgress = Math.round((completedDays / TOTAL_DAYS) * 100);
  const selectedDate = new Date(
    `${getChallengeDate(challenge.start_date, selectedDay)}T00:00:00Z`,
  );

  return {
    monthLabel: getMonthLabel(selectedDate),
    restartCount: challenge.restart_count,
    days: buildMonthDays(visibleRows, challenge.start_date, selectedDay),
    stats: [
      { label: "Days Completed", value: String(completedDays) },
      { label: "Current Streak", value: String(currentStreak), tone: "orange" },
      { label: "Days Missed", value: String(missedDays) },
      { label: "Overall Progress", value: `${overallProgress}%` },
    ],
  };
}
