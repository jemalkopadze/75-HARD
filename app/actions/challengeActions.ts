"use server";

import { revalidatePath } from "next/cache";
import {
  completeToday,
  saveTodayProgressPhoto,
  toggleTodayTask,
} from "@/lib/challenge";

export async function toggleTaskAction(field: string, completed: boolean) {
  await toggleTodayTask(field, completed);
  revalidatePath("/");
}

export async function completeDayAction() {
  await completeToday();
  revalidatePath("/");
  revalidatePath("/calendar");
  revalidatePath("/progress");
}

export async function saveProgressPhotoAction(photoUrl: string) {
  await saveTodayProgressPhoto(photoUrl);
  revalidatePath("/");
  revalidatePath("/progress");
}
