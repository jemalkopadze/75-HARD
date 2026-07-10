import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const FALLBACK_DISPLAY_NAME = "Challenge Athlete";
const AVATAR_BUCKET = "avatars";

export type ProfileData = {
  id: string;
  email: string;
  displayName: string;
  avatarPath: string | null;
  avatarUrl: string | null;
};

async function getAuthenticatedUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  return user;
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

export async function getProfile(): Promise<ProfileData> {
  const supabase = await createClient();
  const user = await getAuthenticatedUser();

  const { data: existingProfile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error(profileError.message);
  }

  let profile = existingProfile;

  if (!profile) {
    const { data: createdProfile, error: createError } = await supabase
      .from("profiles")
      .insert({
        id: user.id,
        display_name: FALLBACK_DISPLAY_NAME,
      })
      .select("*")
      .single();

    if (createError) {
      throw new Error(createError.message);
    }

    profile = createdProfile;
  }

  return {
    id: user.id,
    email: user.email ?? "",
    displayName: profile.display_name?.trim() || FALLBACK_DISPLAY_NAME,
    avatarPath: profile.avatar_url,
    avatarUrl: await getSignedAvatarUrl(profile.avatar_url),
  };
}

export async function updateProfile({
  displayName,
  avatarPath,
}: {
  displayName: string;
  avatarPath: string | null;
}) {
  const supabase = await createClient();
  const user = await getAuthenticatedUser();
  const cleanDisplayName = displayName.trim() || FALLBACK_DISPLAY_NAME;

  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    display_name: cleanDisplayName,
    avatar_url: avatarPath,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    throw new Error(error.message);
  }
}
