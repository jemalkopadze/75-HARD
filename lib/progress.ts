import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ensureActiveChallengeIsCurrent } from "@/lib/challenge";
import type { DailyProgress } from "@/lib/types";

export type ProgressStat = {
  label: string;
  value: string;
  percent: number;
  accent: "purple" | "blue" | "pink" | "cyan";
};

export type WeightProgress = {
  currentKg: number | null;
  changeKg: string;
  chart: WeightEntry[];
  entriesCount: number;
  todayWeight: number | null;
  history: WeightEntry[];
};

export type WeightEntry = {
  id: string;
  date: string;
  dayNumber: number;
  weight: number;
};

export type ProgressData = {
  overallPercent: number;
  stats: ProgressStat[];
  weight: WeightProgress;
};

const TOTAL_DAYS = 75;
const TOTAL_WORKOUT_TASKS = 150;
const TOTAL_WATER_LITERS = 285;
const TOTAL_READING_PAGES = 750;

function getPercent(value: number, total: number) {
  return Math.min(Math.round((value / total) * 100), 100);
}

function formatNumber(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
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

function validateWeight(weight: number) {
  if (!Number.isFinite(weight) || weight < 20 || weight > 300) {
    throw new Error("Please enter a valid weight between 20 and 300 kg.");
  }
}

function formatDisplayDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

function getWeightProgress(
  rows: Pick<DailyProgress, "id" | "date" | "day_number" | "weight">[],
): WeightProgress {
  const chart = rows
    .filter((row): row is WeightEntry & typeof row => row.weight !== null)
    .map((row) => ({
      id: row.id,
      date: row.date,
      dayNumber: row.day_number,
      weight: row.weight,
    }));
  const todayWeight =
    rows.find((row) => row.date === getTodayDate())?.weight ?? null;

  if (chart.length === 0) {
    return {
      currentKg: null,
      changeKg: "0",
      chart: [],
      entriesCount: 0,
      todayWeight,
      history: [],
    };
  }

  const firstWeight = chart[0].weight;
  const latestWeight = chart[chart.length - 1].weight;
  const difference = latestWeight - firstWeight;

  return {
    currentKg: latestWeight,
    changeKg:
      difference > 0 ? `+${formatNumber(difference)}` : formatNumber(difference),
    chart,
    entriesCount: chart.length,
    todayWeight,
    history: [...chart].reverse().slice(0, 5),
  };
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

export async function getProgressData(): Promise<ProgressData> {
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

  const { data: rows, error: progressError } = await supabase
    .from("daily_progress")
    .select(
      "id,is_completed,workout1_completed,workout2_completed,water_amount,pages_read,photo_completed,weight,date,day_number",
    )
    .eq("user_id", user.id)
    .eq("challenge_id", challenge.id)
    .order("date", { ascending: true });

  if (progressError) {
    throw new Error(progressError.message);
  }

  const progressRows = rows ?? [];
  const completedDays = progressRows.filter((row) => row.is_completed).length;
  const completedWorkouts = progressRows.reduce((total, row) => {
    return (
      total +
      (row.workout1_completed ? 1 : 0) +
      (row.workout2_completed ? 1 : 0)
    );
  }, 0);
  const totalWater = progressRows.reduce(
    (total, row) => total + Number(row.water_amount ?? 0),
    0,
  );
  const totalPages = progressRows.reduce(
    (total, row) => total + row.pages_read,
    0,
  );
  const completedPhotos = progressRows.filter((row) => row.photo_completed).length;

  return {
    overallPercent: getPercent(completedDays, TOTAL_DAYS),
    stats: [
      {
        label: "Workouts",
        value: `${completedWorkouts} / ${TOTAL_WORKOUT_TASKS}`,
        percent: getPercent(completedWorkouts, TOTAL_WORKOUT_TASKS),
        accent: "purple",
      },
      {
        label: "Water",
        value: `${formatNumber(totalWater)} / ${TOTAL_WATER_LITERS} L`,
        percent: getPercent(totalWater, TOTAL_WATER_LITERS),
        accent: "blue",
      },
      {
        label: "Reading",
        value: `${totalPages} / ${TOTAL_READING_PAGES} pages`,
        percent: getPercent(totalPages, TOTAL_READING_PAGES),
        accent: "pink",
      },
      {
        label: "Progress Photos",
        value: `${completedPhotos} / ${TOTAL_DAYS}`,
        percent: getPercent(completedPhotos, TOTAL_DAYS),
        accent: "cyan",
      },
    ],
    weight: getWeightProgress(progressRows),
  };
}

export async function saveTodayWeight(weight: number) {
  validateWeight(weight);

  const supabase = await createClient();
  const userId = await getAuthenticatedUserId();
  const today = getTodayDate();

  const { data: challenge, error: challengeError } = await supabase
    .from("challenges")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("restart_count", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (challengeError) {
    throw new Error(challengeError.message);
  }

  if (!challenge) {
    throw new Error("No active challenge found. Visit the Dashboard first.");
  }

  const dayNumber = Math.min(
    getChallengeDay(challenge.current_day),
    getRealChallengeDay(challenge.start_date),
  );

  const { data: existingProgress, error: loadError } = await supabase
    .from("daily_progress")
    .select("id")
    .eq("user_id", userId)
    .eq("challenge_id", challenge.id)
    .eq("date", today)
    .maybeSingle();

  if (loadError) {
    throw new Error(loadError.message);
  }

  if (existingProgress) {
    const { error: updateError } = await supabase
      .from("daily_progress")
      .update({
        weight,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existingProgress.id)
      .eq("user_id", userId);

    if (updateError) {
      throw new Error(updateError.message);
    }

    return;
  }

  const { error: insertError } = await supabase.from("daily_progress").insert({
    user_id: userId,
    challenge_id: challenge.id,
    date: today,
    day_number: dayNumber,
    weight,
  });

  if (insertError) {
    throw new Error(insertError.message);
  }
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

  if (!challenge) {
    throw new Error("No active challenge found. Visit the Dashboard first.");
  }

  return challenge;
}

async function updateOwnedWeight(rowId: string, weight: number | null) {
  const supabase = await createClient();
  const userId = await getAuthenticatedUserId();
  const challenge = await getActiveChallengeForUser(userId);

  const { data: row, error: loadError } = await supabase
    .from("daily_progress")
    .select("id")
    .eq("id", rowId)
    .eq("user_id", userId)
    .eq("challenge_id", challenge.id)
    .maybeSingle();

  if (loadError) {
    throw new Error(loadError.message);
  }

  if (!row) {
    throw new Error("Weight entry not found.");
  }

  const { error: updateError } = await supabase
    .from("daily_progress")
    .update({
      weight,
      updated_at: new Date().toISOString(),
    })
    .eq("id", row.id)
    .eq("user_id", userId)
    .eq("challenge_id", challenge.id);

  if (updateError) {
    throw new Error(updateError.message);
  }
}

export async function updateWeightEntry(rowId: string, weight: number) {
  validateWeight(weight);
  await updateOwnedWeight(rowId, weight);
}

export async function deleteWeightEntry(rowId: string) {
  await updateOwnedWeight(rowId, null);
}

export { formatDisplayDate };
