"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChangeEvent, useState, useTransition } from "react";
import { Camera, User } from "lucide-react";
import { updateProfileAction } from "@/app/actions/profileActions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/client";
import type { ProfileData } from "@/lib/profile";

type ProfileCardProps = {
  profile: ProfileData;
};

function getFileExtension(file: File) {
  return file.name.split(".").pop()?.toLowerCase() || "jpg";
}

function getProfileErrorMessage(error: Error) {
  if (error.message.toLowerCase().includes("bucket not found")) {
    return "Avatar storage bucket is missing. Create a Supabase Storage bucket named avatars.";
  }

  return error.message;
}

export function ProfileCard({ profile }: ProfileCardProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [avatarPath, setAvatarPath] = useState(profile.avatarPath);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleCancel() {
    setDisplayName(profile.displayName);
    setAvatarPath(profile.avatarPath);
    setAvatarUrl(profile.avatarUrl);
    setAvatarFile(null);
    setError("");
    setIsEditing(false);
  }

  function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file.");
      return;
    }

    setError("");
    setAvatarFile(file);
    setAvatarUrl(URL.createObjectURL(file));
  }

  function handleSave() {
    setError("");

    startTransition(async () => {
      try {
        let nextAvatarPath = avatarPath;

        if (avatarFile) {
          const supabase = createClient();
          const {
            data: { user },
            error: userError,
          } = await supabase.auth.getUser();

          if (userError || !user) {
            throw new Error("Please log in again.");
          }

          const path = `${user.id}/avatar-${Date.now()}.${getFileExtension(
            avatarFile,
          )}`;
          const { error: uploadError } = await supabase.storage
            .from("avatars")
            .upload(path, avatarFile, {
              cacheControl: "3600",
              upsert: true,
            });

          if (uploadError) {
            throw new Error(uploadError.message);
          }

          const { data: signedAvatar, error: signedUrlError } =
            await supabase.storage
              .from("avatars")
              .createSignedUrl(path, 60 * 60);

          if (signedUrlError) {
            throw new Error(signedUrlError.message);
          }

          nextAvatarPath = path;
          setAvatarUrl(signedAvatar.signedUrl);
        }

        await updateProfileAction({
          displayName,
          avatarPath: nextAvatarPath,
        });

        setAvatarPath(nextAvatarPath);
        setAvatarFile(null);
        setIsEditing(false);
        router.refresh();
      } catch (profileError) {
        setError(
          profileError instanceof Error
            ? getProfileErrorMessage(profileError)
            : "Could not save profile.",
        );
      }
    });
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-primary/15 text-primary">
            {avatarUrl ? (
              <Image
                alt="Profile avatar"
                className="object-cover"
                fill
                sizes="56px"
                src={avatarUrl}
              />
            ) : (
              <User className="size-7" aria-hidden="true" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-normal text-foreground">
              Profile
            </h2>
            <p className="text-sm text-muted">{profile.email}</p>
          </div>
        </div>

        {!isEditing ? (
          <Button
            className="px-4 py-2 text-xs"
            onClick={() => setIsEditing(true)}
            type="button"
          >
            Edit Profile
          </Button>
        ) : null}
      </div>

      {!isEditing ? (
        <p className="text-base font-semibold text-foreground">
          {displayName || "Challenge Athlete"}
        </p>
      ) : (
        <div className="space-y-4">
          <label className="grid gap-2 text-sm font-semibold text-foreground">
            Display name
            <input
              className="rounded-2xl border border-border bg-white/[0.03] px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary"
              disabled={isPending}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="Challenge Athlete"
              type="text"
              value={displayName}
            />
          </label>

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-border bg-white/[0.03] px-4 py-3 text-sm font-semibold text-foreground transition hover:border-primary/50">
            <Camera className="size-4" aria-hidden="true" />
            Upload Avatar
            <input
              accept="image/*"
              className="sr-only"
              disabled={isPending}
              onChange={handleAvatarChange}
              type="file"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <Button disabled={isPending} onClick={handleSave} type="button">
              {isPending ? "Saving..." : "Save"}
            </Button>
            <Button
              className="bg-white/10 text-muted shadow-none hover:text-foreground focus-visible:outline-white/30"
              disabled={isPending}
              onClick={handleCancel}
              type="button"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {error ? (
        <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-3 text-sm font-medium text-red-200">
          {error}
        </p>
      ) : null}
    </Card>
  );
}
