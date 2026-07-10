import { createClient } from "@/lib/supabase/client";

const BUCKET_NAME = "progress-photos";
const SIGNED_URL_EXPIRES_IN = 60 * 60 * 24 * 365;

type UploadProgressPhotoParams = {
  challengeId: string;
  file: File;
};

function getFileExtension(file: File) {
  return file.name.split(".").pop()?.toLowerCase() || "jpg";
}

export async function uploadProgressPhoto({
  challengeId,
  file,
}: UploadProgressPhotoParams) {
  const supabase = createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error("You must be logged in to upload a progress photo.");
  }

  const today = new Date().toISOString().slice(0, 10);
  const path = `${user.id}/${challengeId}/${today}.${getFileExtension(file)}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data: signedUrlData, error: signedUrlError } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(path, SIGNED_URL_EXPIRES_IN);

  if (signedUrlError) {
    throw new Error(signedUrlError.message);
  }

  return signedUrlData.signedUrl;
}
