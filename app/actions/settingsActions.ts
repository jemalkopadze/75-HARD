"use server";

import { revalidatePath } from "next/cache";
import { restartChallenge } from "@/lib/settings";

export async function restartChallengeAction() {
  await restartChallenge();
  revalidatePath("/");
  revalidatePath("/calendar");
  revalidatePath("/progress");
  revalidatePath("/settings");
}
