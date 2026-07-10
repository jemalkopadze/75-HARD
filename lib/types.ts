import type { Database } from "@/types/database";

export type ChallengeStatus =
  Database["public"]["Tables"]["challenges"]["Row"]["status"];

export type Challenge =
  Database["public"]["Tables"]["challenges"]["Row"];

export type ChallengeInsert =
  Database["public"]["Tables"]["challenges"]["Insert"];

export type ChallengeUpdate =
  Database["public"]["Tables"]["challenges"]["Update"];

export type DailyProgress =
  Database["public"]["Tables"]["daily_progress"]["Row"];

export type DailyProgressInsert =
  Database["public"]["Tables"]["daily_progress"]["Insert"];

export type DailyProgressUpdate =
  Database["public"]["Tables"]["daily_progress"]["Update"];

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export type ProfileInsert =
  Database["public"]["Tables"]["profiles"]["Insert"];

export type ProfileUpdate =
  Database["public"]["Tables"]["profiles"]["Update"];
