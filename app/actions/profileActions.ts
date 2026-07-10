"use server";

import { revalidatePath } from "next/cache";
import { updateProfile } from "@/lib/profile";

export async function updateProfileAction({
  displayName,
  avatarPath,
}: {
  displayName: string;
  avatarPath: string | null;
}) {
  await updateProfile({ displayName, avatarPath });
  revalidatePath("/settings");
}
