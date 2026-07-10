import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Challenge, DailyProgress } from "@/lib/types";

export type TaskField =
  | "workout1_completed"
  | "workout2_completed"
  | "diet_completed"
  | "water_completed"
  | "reading_completed"
  | "photo_completed";

export type DashboardTaskState = {
  id: TaskField;
  label: string;
  completed: boolean;
  field?: TaskField;
  optional?: boolean;
};

export type DashboardData = {
  challengeId: string;
  day: number;
  totalDays: number;
  percentComplete: number;
  subtitle: string;
  currentStreakDays: number;
  tasks: DashboardTaskState[];
  canCompleteDay: boolean;
  isTodayCompleted: boolean;
  progressPhotoUrl: string | null;
};

const TOTAL_DAYS = 75;
const taskFields: TaskField[] = [
  "workout1_completed",
  "workout2_completed",
  "diet_completed",
  "water_completed",
  "reading_completed",
  "photo_completed",
];
const requiredTaskFields: TaskField[] = [
  "workout1_completed",
  "workout2_completed",
  "diet_completed",
  "water_completed",
  "reading_completed",
];

function assertAllowedTaskField(field: string): asserts field is TaskField {
  if (!taskFields.includes(field as TaskField)) {
    throw new Error("Invalid task field.");
  }
}

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function getChallengeDate(startDate: string, dayNumber: number) {
  const value = new Date(`${startDate}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + dayNumber - 1);

  return value.toISOString().slice(0, 10);
}

function getChallengeDay(currentDay: number) {
  return Math.min(Math.max(currentDay, 1), TOTAL_DAYS);
}

function getRealChallengeDay(startDate: string) {
  const start = new Date(`${startDate}T00:00:00Z`).getTime();
  const today = new Date(`${getTodayDate()}T00:00:00Z`).getTime();
  const dayMs = 24 * 60 * 60 * 1000;

  return getChallengeDay(Math.floor((today - start) / dayMs) + 1);
}

function areRequiredTasksComplete(progress: Pick<DailyProgress, TaskField>) {
  return requiredTaskFields.every((field) => progress[field]);
}

function getTasks(progress: Pick<DailyProgress, TaskField>): DashboardTaskState[] {
  return [
    {
      id: "workout1_completed",
      label: "Workout #1 (45 min)",
      completed: progress.workout1_completed,
      field: "workout1_completed",
    },
    {
      id: "workout2_completed",
      label: "Workout #2 (Outdoor)",
      completed: progress.workout2_completed,
      field: "workout2_completed",
    },
    {
      id: "diet_completed",
      label: "Follow Diet",
      completed: progress.diet_completed,
      field: "diet_completed",
    },
    {
      id: "water_completed",
      label: "Drink Water 3.8 / 3.8 L",
      completed: progress.water_completed,
      field: "water_completed",
    },
    {
      id: "reading_completed",
      label: "Read 10 Pages",
      completed: progress.reading_completed,
      field: "reading_completed",
    },
    {
      id: "photo_completed",
      label: "Progress Photo",
      completed: progress.photo_completed,
      optional: true,
    },
  ];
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

function getProgressValuesForField(field: TaskField, completed: boolean) {
  return field === "water_completed"
    ? { water_amount: completed ? 3.8 : 0 }
    : field === "reading_completed"
      ? { pages_read: completed ? 10 : 0 }
      : {};
}

async function getCurrentDayProgress(
  userId: string,
  challengeId: string,
  dayNumber: number,
) {
  const supabase = await createClient();
  const { data: progress, error } = await supabase
    .from("daily_progress")
    .select("*")
    .eq("user_id", userId)
    .eq("challenge_id", challengeId)
    .eq("day_number", dayNumber)
    .limit(1)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return progress;
}

async function getOrCreateCurrentDayProgress({
  userId,
  challengeId,
  startDate,
  dayNumber,
}: {
  userId: string;
  challengeId: string;
  startDate: string;
  dayNumber: number;
}) {
  const supabase = await createClient();
  const { data: existingProgress, error: progressError } = await supabase
    .from("daily_progress")
    .select("*")
    .eq("user_id", userId)
    .eq("challenge_id", challengeId)
    .eq("day_number", dayNumber)
    .limit(1)
    .maybeSingle();

  if (progressError) {
    throw new Error(progressError.message);
  }

  if (existingProgress) {
    return existingProgress;
  }

  const { data: createdProgress, error: createProgressError } = await supabase
    .from("daily_progress")
    .insert({
      user_id: userId,
      challenge_id: challengeId,
      date: getChallengeDate(startDate, dayNumber),
      day_number: dayNumber,
    })
    .select("*")
    .single();

  if (createProgressError) {
    throw new Error(createProgressError.message);
  }

  return createdProgress;
}

function getCompletedProgressRows(
  rows: Pick<DailyProgress, "day_number" | "is_completed">[] | null,
  maxDay: number,
) {
  return (
    rows?.filter(
      (row, index, allRows) =>
        row.is_completed &&
        row.day_number <= maxDay &&
        allRows.findIndex((item) => item.day_number === row.day_number) ===
          index,
    ) ?? []
  );
}

async function getAuthenticatedUserId() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  return user.id;
}

async function getActiveChallengeForUser(userId: string) {
  const supabase = await createClient();
  const { data: challenge, error } = await supabase
    .from("challenges")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("restart_count", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return challenge;
}

async function createActiveChallenge(userId: string, restartCount: number) {
  const supabase = await createClient();
  const { data: challenge, error } = await supabase
    .from("challenges")
    .insert({
      user_id: userId,
      start_date: getTodayDate(),
      current_day: 1,
      status: "active",
      restart_count: restartCount,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return challenge;
}

async function getMissedProgressRow(
  challenge: Challenge,
  rows: DailyProgress[],
) {
  const supabase = await createClient();
  const today = getTodayDate();
  const existingMissedRow = rows.find(
    (row) =>
      row.date < today &&
      !row.is_completed &&
      !areRequiredTasksComplete(row),
  );

  if (existingMissedRow) {
    return existingMissedRow;
  }

  const rowsByDay = new Map(rows.map((row) => [row.day_number, row]));
  const lastPastDay = Math.min(
    getRealChallengeDay(challenge.start_date) - 1,
    TOTAL_DAYS,
  );

  for (let dayNumber = 1; dayNumber <= lastPastDay; dayNumber += 1) {
    const row = rowsByDay.get(dayNumber);

    if (!row) {
      const { data: failedProgress, error } = await supabase
        .from("daily_progress")
        .insert({
          user_id: challenge.user_id,
          challenge_id: challenge.id,
          date: getChallengeDate(challenge.start_date, dayNumber),
          day_number: dayNumber,
          is_failed: true,
        })
        .select("*")
        .single();

      if (error) {
        throw new Error(error.message);
      }

      return failedProgress;
    }

    if (!row.is_completed && !areRequiredTasksComplete(row)) {
      return row;
    }
  }

  return null;
}

export async function ensureActiveChallengeIsCurrent(userId: string) {
  const supabase = await createClient();
  const challenge = await getActiveChallengeForUser(userId);

  if (!challenge) {
    return null;
  }

  const { data: progressRows, error: progressError } = await supabase
    .from("daily_progress")
    .select("*")
    .eq("user_id", userId)
    .eq("challenge_id", challenge.id)
    .order("day_number", { ascending: true });

  if (progressError) {
    throw new Error(progressError.message);
  }

  const missedProgress = await getMissedProgressRow(
    challenge,
    progressRows ?? [],
  );

  if (!missedProgress) {
    return challenge;
  }

  const { error: failProgressError } = await supabase
    .from("daily_progress")
    .update({
      is_failed: true,
      is_completed: false,
      updated_at: new Date().toISOString(),
    })
    .eq("id", missedProgress.id)
    .eq("user_id", userId)
    .eq("challenge_id", challenge.id);

  if (failProgressError) {
    throw new Error(failProgressError.message);
  }

  const { error: failChallengeError } = await supabase
    .from("challenges")
    .update({
      status: "failed",
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("status", "active");

  if (failChallengeError) {
    throw new Error(failChallengeError.message);
  }

  return createActiveChallenge(userId, challenge.restart_count + 1);
}

export async function getDashboardData(): Promise<DashboardData> {
  const supabase = await createClient();
  const userId = await getAuthenticatedUserId();
  const today = getTodayDate();
  let challenge = await ensureActiveChallengeIsCurrent(userId);

  if (!challenge) {
    const { data: createdChallenge, error: createChallengeError } =
      await supabase
        .from("challenges")
        .insert({
          user_id: userId,
          start_date: today,
        })
        .select("*")
        .single();

    if (createChallengeError) {
      throw new Error(createChallengeError.message);
    }

    challenge = createdChallenge;
  }

  const currentDay = Math.min(
    getChallengeDay(challenge.current_day),
    getRealChallengeDay(challenge.start_date),
  );
  const todayProgress = await getOrCreateCurrentDayProgress({
    userId,
    challengeId: challenge.id,
    startDate: challenge.start_date,
    dayNumber: currentDay,
  });

  const { data: completedRows, error: completedError } = await supabase
    .from("daily_progress")
    .select("day_number,is_completed")
    .eq("user_id", userId)
    .eq("challenge_id", challenge.id)
    .eq("is_completed", true);

  if (completedError) {
    throw new Error(completedError.message);
  }

  const completedProgressRows = getCompletedProgressRows(
    completedRows,
    currentDay,
  );
  const completedDays = completedProgressRows.length;
  const percentComplete = Math.round((completedDays / TOTAL_DAYS) * 100);
  const tasks = getTasks(todayProgress);

  return {
    challengeId: challenge.id,
    day: currentDay,
    totalDays: TOTAL_DAYS,
    percentComplete,
    subtitle: "Discipline today, freedom tomorrow.",
    currentStreakDays: calculateStreak(completedProgressRows),
    tasks,
    canCompleteDay: areRequiredTasksComplete(todayProgress),
    isTodayCompleted: todayProgress.is_completed,
    progressPhotoUrl: todayProgress.progress_photo_url,
  };
}

export async function toggleTodayTask(field: string, completed: boolean) {
  assertAllowedTaskField(field);

  const supabase = await createClient();
  const userId = await getAuthenticatedUserId();
  const dashboard = await getDashboardData();

  const progress = await getCurrentDayProgress(
    userId,
    dashboard.challengeId,
    dashboard.day,
  );

  if (progress.is_completed) {
    throw new Error("This day is already complete.");
  }

  const nextProgress = {
    ...progress,
    [field]: completed,
  };
  const shouldKeepCompleted =
    progress.is_completed && areRequiredTasksComplete(nextProgress);

  const { error: updateError } = await supabase
    .from("daily_progress")
    .update({
      [field]: completed,
      ...getProgressValuesForField(field, completed),
      is_completed: shouldKeepCompleted,
      is_failed: false,
    })
    .eq("id", progress.id)
    .eq("user_id", userId);

  if (updateError) {
    throw new Error(updateError.message);
  }
}

export async function completeToday() {
  const supabase = await createClient();
  const userId = await getAuthenticatedUserId();
  const dashboard = await getDashboardData();

  const progress = await getCurrentDayProgress(
    userId,
    dashboard.challengeId,
    dashboard.day,
  );

  if (progress.is_completed) {
    throw new Error("This day is already complete.");
  }

  if (!areRequiredTasksComplete(progress)) {
    throw new Error("Complete all required tasks first.");
  }

  const { error: updateError } = await supabase
    .from("daily_progress")
    .update({
      is_completed: true,
      is_failed: false,
    })
    .eq("id", progress.id)
    .eq("user_id", userId);

  if (updateError) {
    throw new Error(updateError.message);
  }

  const nextCurrentDay =
    dashboard.day < TOTAL_DAYS ? dashboard.day + 1 : TOTAL_DAYS;
  const nextStatus = dashboard.day >= TOTAL_DAYS ? "completed" : "active";

  const { error: challengeUpdateError } = await supabase
    .from("challenges")
    .update({
      current_day: nextCurrentDay,
      status: nextStatus,
    })
    .eq("id", dashboard.challengeId)
    .eq("user_id", userId)
    .eq("status", "active");

  if (challengeUpdateError) {
    throw new Error(challengeUpdateError.message);
  }
}

export async function saveTodayProgressPhoto(photoUrl: string) {
  const supabase = await createClient();
  const userId = await getAuthenticatedUserId();
  const dashboard = await getDashboardData();

  if (dashboard.isTodayCompleted) {
    throw new Error("This day is already complete.");
  }

  const { error: updateError } = await supabase
    .from("daily_progress")
    .update({
      progress_photo_url: photoUrl,
      photo_completed: true,
      is_failed: false,
    })
    .eq("user_id", userId)
    .eq("challenge_id", dashboard.challengeId)
    .eq("day_number", dashboard.day);

  if (updateError) {
    throw new Error(updateError.message);
  }
}
