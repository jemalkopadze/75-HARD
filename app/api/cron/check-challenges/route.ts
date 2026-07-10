import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import type { Challenge, DailyProgress } from "@/lib/types";

const TOTAL_DAYS = 75;

type RequiredProgressFields = Pick<
  DailyProgress,
  | "workout1_completed"
  | "workout2_completed"
  | "diet_completed"
  | "water_completed"
  | "reading_completed"
>;

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function getChallengeDate(startDate: string, dayNumber: number) {
  const value = new Date(`${startDate}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + dayNumber - 1);

  return value.toISOString().slice(0, 10);
}

function getRealChallengeDay(startDate: string) {
  const start = new Date(`${startDate}T00:00:00Z`).getTime();
  const today = new Date(`${getTodayDate()}T00:00:00Z`).getTime();
  const dayMs = 24 * 60 * 60 * 1000;

  return Math.min(Math.max(Math.floor((today - start) / dayMs) + 1, 1), TOTAL_DAYS);
}

function areRequiredTasksComplete(progress: RequiredProgressFields) {
  return (
    progress.workout1_completed &&
    progress.workout2_completed &&
    progress.diet_completed &&
    progress.water_completed &&
    progress.reading_completed
  );
}

function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Supabase admin environment variables are missing.");
  }

  return createClient<Database>(supabaseUrl, serviceRoleKey);
}

async function findMissedProgress(
  supabase: ReturnType<typeof createAdminClient>,
  challenge: Challenge,
) {
  const { data: rows, error } = await supabase
    .from("daily_progress")
    .select("*")
    .eq("user_id", challenge.user_id)
    .eq("challenge_id", challenge.id)
    .order("day_number", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const progressRows = rows ?? [];
  const today = getTodayDate();
  const existingMissed = progressRows.find(
    (row) =>
      row.date < today &&
      !row.is_completed &&
      !areRequiredTasksComplete(row),
  );

  if (existingMissed) {
    return existingMissed;
  }

  const rowsByDay = new Map(progressRows.map((row) => [row.day_number, row]));
  const lastPastDay = Math.min(
    getRealChallengeDay(challenge.start_date) - 1,
    TOTAL_DAYS,
  );

  for (let dayNumber = 1; dayNumber <= lastPastDay; dayNumber += 1) {
    const row = rowsByDay.get(dayNumber);

    if (!row) {
      const { data: failedProgress, error: insertError } = await supabase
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

      if (insertError) {
        throw new Error(insertError.message);
      }

      return failedProgress;
    }

    if (!row.is_completed && !areRequiredTasksComplete(row)) {
      return row;
    }
  }

  return null;
}

async function failAndRestartChallenge(
  supabase: ReturnType<typeof createAdminClient>,
  challenge: Challenge,
  missedProgress: DailyProgress,
) {
  const { error: failProgressError } = await supabase
    .from("daily_progress")
    .update({
      is_failed: true,
      is_completed: false,
      updated_at: new Date().toISOString(),
    })
    .eq("id", missedProgress.id)
    .eq("user_id", challenge.user_id)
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
    .eq("user_id", challenge.user_id)
    .eq("status", "active");

  if (failChallengeError) {
    throw new Error(failChallengeError.message);
  }

  const { data: activeChallenge, error: activeError } = await supabase
    .from("challenges")
    .select("id")
    .eq("user_id", challenge.user_id)
    .eq("status", "active")
    .maybeSingle();

  if (activeError) {
    throw new Error(activeError.message);
  }

  if (activeChallenge) {
    return false;
  }

  const { error: createError } = await supabase.from("challenges").insert({
    user_id: challenge.user_id,
    start_date: getTodayDate(),
    current_day: 1,
    status: "active",
    restart_count: challenge.restart_count + 1,
  });

  if (createError) {
    throw new Error(createError.message);
  }

  return true;
}

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");

  if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const { data: challenges, error } = await supabase
    .from("challenges")
    .select("*")
    .eq("status", "active");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let restartedCount = 0;

  for (const challenge of challenges ?? []) {
    const missedProgress = await findMissedProgress(supabase, challenge);

    if (missedProgress) {
      const restarted = await failAndRestartChallenge(
        supabase,
        challenge,
        missedProgress,
      );

      if (restarted) {
        restartedCount += 1;
      }
    }
  }

  return NextResponse.json({
    checked: challenges?.length ?? 0,
    restarted: restartedCount,
  });
}
