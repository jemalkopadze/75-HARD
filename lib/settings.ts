import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ensureActiveChallengeIsCurrent } from "@/lib/challenge";
import type { ChallengeStatus, DailyProgress } from "@/lib/types";

const TOTAL_DAYS = 75;

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function formatStartedDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

function getStatusLabel(status: ChallengeStatus) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function calculateCurrentStreak(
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

export type DailyChallengeSettingsData = {
  hasActiveChallenge: boolean;
  currentDay: number;
  totalDays: number;
  progressPercent: number;
  completedDays: number;
  currentStreak: number;
  startedDate: string;
  status: string;
  restartCount: number;
};

export async function getDailyChallengeSettingsData(): Promise<DailyChallengeSettingsData | null> {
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
    return null;
  }

  const { data: progressRows, error: progressError } = await supabase
    .from("daily_progress")
    .select("day_number,is_completed")
    .eq("user_id", user.id)
    .eq("challenge_id", challenge.id)
    .order("day_number", { ascending: true });

  if (progressError) {
    throw new Error(progressError.message);
  }

  const rows = progressRows ?? [];
  const completedDays = rows.filter((row) => row.is_completed).length;

  return {
    hasActiveChallenge: true,
    currentDay: Math.min(Math.max(challenge.current_day, 1), TOTAL_DAYS),
    totalDays: TOTAL_DAYS,
    progressPercent: Math.round((completedDays / TOTAL_DAYS) * 100),
    completedDays,
    currentStreak: calculateCurrentStreak(rows),
    startedDate: formatStartedDate(challenge.start_date),
    status: getStatusLabel(challenge.status),
    restartCount: challenge.restart_count,
  };
}

export async function restartChallenge() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const { data: latestChallenge, error: latestChallengeError } = await supabase
    .from("challenges")
    .select("restart_count")
    .eq("user_id", user.id)
    .order("restart_count", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (latestChallengeError) {
    throw new Error(latestChallengeError.message);
  }

  const nextRestartCount = (latestChallenge?.restart_count ?? 0) + 1;

  const { error: failError } = await supabase
    .from("challenges")
    .update({
      status: "failed",
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", user.id)
    .eq("status", "active");

  if (failError) {
    throw new Error(failError.message);
  }

  const { error: createError } = await supabase.from("challenges").insert({
    user_id: user.id,
    start_date: getTodayDate(),
    current_day: 1,
    status: "active",
    restart_count: nextRestartCount,
  });

  if (createError) {
    throw new Error(createError.message);
  }
}
