import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Challenge, DailyProgress, Profile } from "@/lib/types";

const TOTAL_DAYS = 75;
const FALLBACK_DISPLAY_NAME = "Challenge Athlete";
const AVATAR_BUCKET = "avatars";

export type LeaderboardEntry = {
  userId: string;
  rank: number;
  displayName: string;
  avatarUrl: string | null;
  currentDay: number;
  completedDays: number;
  currentStreak: number;
  progressPercent: number;
  restartCount: number;
  status: string;
  startDate: string;
};

export type LeaderboardData = {
  entries: LeaderboardEntry[];
  currentUserEntry: LeaderboardEntry | null;
};

function formatStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function calculateStreak(rows: Pick<DailyProgress, "day_number" | "is_completed">[]) {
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

async function getSignedAvatarUrl(path: string | null) {
  if (!path) {
    return null;
  }

  if (path.startsWith("http")) {
    return path;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .createSignedUrl(path, 60 * 60);

  if (error) {
    return null;
  }

  return data.signedUrl;
}

export async function getLeaderboardData(): Promise<LeaderboardData> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  // TODO: add profiles.show_on_leaderboard boolean default true for privacy control.
  const { data: challenges, error: challengeError } = await supabase
    .from("challenges")
    .select("*")
    .in("status", ["active", "completed"]);

  if (challengeError) {
    throw new Error(challengeError.message);
  }

  const challengeRows = (challenges ?? []) as Challenge[];
  const userIds = [...new Set(challengeRows.map((challenge) => challenge.user_id))];
  const challengeIds = challengeRows.map((challenge) => challenge.id);

  if (challengeRows.length === 0) {
    return {
      entries: [],
      currentUserEntry: null,
    };
  }

  const [{ data: profiles, error: profileError }, { data: progressRows, error: progressError }] =
    await Promise.all([
      supabase.from("profiles").select("id,display_name,avatar_url").in("id", userIds),
      supabase
        .from("daily_progress")
        .select("challenge_id,day_number,is_completed")
        .in("challenge_id", challengeIds)
        .order("day_number", { ascending: true }),
    ]);

  if (profileError) {
    throw new Error(profileError.message);
  }

  if (progressError) {
    throw new Error(progressError.message);
  }

  const profilesByUserId = new Map(
    ((profiles ?? []) as Pick<Profile, "id" | "display_name" | "avatar_url">[]).map(
      (profile) => [profile.id, profile],
    ),
  );
  const progressByChallengeId = new Map<
    string,
    Pick<DailyProgress, "day_number" | "is_completed">[]
  >();

  for (const row of progressRows ?? []) {
    const existing = progressByChallengeId.get(row.challenge_id) ?? [];
    existing.push(row);
    progressByChallengeId.set(row.challenge_id, existing);
  }

  const entries = await Promise.all(
    challengeRows.map(async (challenge) => {
      const profile = profilesByUserId.get(challenge.user_id);
      const rows = progressByChallengeId.get(challenge.id) ?? [];
      const completedDays = rows.filter((row) => row.is_completed).length;

      return {
        userId: challenge.user_id,
        rank: 0,
        displayName: profile?.display_name?.trim() || FALLBACK_DISPLAY_NAME,
        avatarUrl: await getSignedAvatarUrl(profile?.avatar_url ?? null),
        currentDay: Math.min(Math.max(challenge.current_day, 1), TOTAL_DAYS),
        completedDays,
        currentStreak: calculateStreak(rows),
        progressPercent: Math.round((completedDays / TOTAL_DAYS) * 100),
        restartCount: challenge.restart_count,
        status: formatStatus(challenge.status),
        startDate: challenge.start_date,
      };
    }),
  );

  const rankedEntries = entries
    .sort((a, b) => {
      if (b.completedDays !== a.completedDays) {
        return b.completedDays - a.completedDays;
      }

      if (b.currentStreak !== a.currentStreak) {
        return b.currentStreak - a.currentStreak;
      }

      if (a.restartCount !== b.restartCount) {
        return a.restartCount - b.restartCount;
      }

      return a.startDate.localeCompare(b.startDate);
    })
    .map((entry, index) => ({
      ...entry,
      rank: index + 1,
    }));

  return {
    entries: rankedEntries,
    currentUserEntry:
      rankedEntries.find((entry) => entry.userId === user.id) ?? null,
  };
}
