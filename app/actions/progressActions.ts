"use server";

import { revalidatePath } from "next/cache";
import {
  deleteWeightEntry,
  saveTodayWeight,
  updateWeightEntry,
} from "@/lib/progress";

export async function saveTodayWeightAction(weight: number) {
  await saveTodayWeight(weight);
  revalidatePath("/progress");
}

export async function updateWeightEntryAction(rowId: string, weight: number) {
  await updateWeightEntry(rowId, weight);
  revalidatePath("/progress");
}

export async function deleteWeightEntryAction(rowId: string) {
  await deleteWeightEntry(rowId);
  revalidatePath("/progress");
}
