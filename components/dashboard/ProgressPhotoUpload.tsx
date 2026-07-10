"use client";

import Image from "next/image";
import { ChangeEvent, useState, useTransition } from "react";
import { Camera } from "lucide-react";
import { saveProgressPhotoAction } from "@/app/actions/challengeActions";
import { Card } from "@/components/ui/Card";
import { uploadProgressPhoto } from "@/lib/photoUpload";

type ProgressPhotoUploadProps = {
  challengeId: string;
  photoUrl: string | null;
  locked?: boolean;
};

export function ProgressPhotoUpload({
  challengeId,
  photoUrl,
  locked = false,
}: ProgressPhotoUploadProps) {
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState(photoUrl);
  const [isPending, startTransition] = useTransition();

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file.");
      return;
    }

    setError("");
    startTransition(async () => {
      try {
        const signedUrl = await uploadProgressPhoto({ challengeId, file });
        await saveProgressPhotoAction(signedUrl);
        setPreviewUrl(signedUrl);
      } catch (uploadError) {
        setError(
          uploadError instanceof Error
            ? uploadError.message
            : "Could not upload progress photo.",
        );
      }
    });
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-normal text-foreground">
            Progress photo
          </h2>
          <p className="mt-1 text-sm text-muted">
            {locked
              ? "Photo saved for this completed day."
              : "Upload or replace today's photo."}
          </p>
        </div>
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent-pink/15 text-accent-pink">
          <Camera className="size-6" aria-hidden="true" />
        </div>
      </div>

      {previewUrl ? (
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-white/[0.03]">
          <Image
            alt="Today progress photo"
            className="object-cover"
            fill
            sizes="(max-width: 768px) 100vw, 420px"
            src={previewUrl}
          />
        </div>
      ) : null}

      <label
        className={`flex items-center justify-center rounded-2xl px-6 py-3 text-sm font-semibold text-white shadow-lg transition ${
          locked
            ? "cursor-not-allowed bg-white/10 text-muted shadow-none"
            : "cursor-pointer bg-primary shadow-primary/25 hover:brightness-110"
        }`}
      >
        {locked
          ? "Day Complete"
          : isPending
            ? "Uploading..."
            : previewUrl
              ? "Replace Photo"
              : "Upload Photo"}
        <input
          accept="image/*"
          className="sr-only"
          disabled={isPending || locked}
          onChange={handleFileChange}
          type="file"
        />
      </label>

      {error ? (
        <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-3 text-sm font-medium text-red-200">
          {error}
        </p>
      ) : null}
    </Card>
  );
}
