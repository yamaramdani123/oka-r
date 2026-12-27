import "server-only";

import { createClient } from "./server";
import type { StorageBucket } from "@/types";

export const BUCKET_CONFIG: Record<
  StorageBucket,
  { maxBytes: number; allowedMimeTypes: string[]; maxDimension?: number }
> = {
  "profile-images": {
    maxBytes: 5 * 1024 * 1024,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
  },
  "project-images": {
    maxBytes: 8 * 1024 * 1024,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
  },
  certificates: {
    maxBytes: 8 * 1024 * 1024,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  },
  "skill-icons": {
    maxBytes: 2 * 1024 * 1024,
    allowedMimeTypes: [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/svg+xml",
    ],
  },
};

export const STORAGE_BUCKETS = Object.keys(BUCKET_CONFIG) as StorageBucket[];

export function isStorageBucket(value: string): value is StorageBucket {
  return STORAGE_BUCKETS.includes(value as StorageBucket);
}

export function sanitizeFileName(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export async function uploadImage({
  bucket,
  file,
  path,
}: {
  bucket: StorageBucket;
  file: File;
  path?: string;
}): Promise<{ path: string; publicUrl: string }> {
  const supabase = await createClient();
  if (!supabase) throw new Error("Supabase is not configured");

  const config = BUCKET_CONFIG[bucket];
  if (!config.allowedMimeTypes.includes(file.type)) {
    throw new Error(`Unsupported file type: ${file.type}`);
  }
  if (file.size > config.maxBytes) {
    throw new Error(
      `File is too large (max ${Math.round(config.maxBytes / 1024 / 1024)}MB)`,
    );
  }
  if (file.size === 0) throw new Error("Empty file");

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
  const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const objectPath = path ?? `uploads/${fileName}`;

  const arrayBuffer = await file.arrayBuffer();
  const { error } = await supabase.storage
    .from(bucket)
    .upload(objectPath, arrayBuffer, {
      contentType: file.type,
      upsert: Boolean(path),
      cacheControl: "31536000",
    });

  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath);
  return { path: objectPath, publicUrl: data.publicUrl };
}

export async function deleteImage(
  bucket: StorageBucket,
  path: string,
): Promise<void> {
  const supabase = await createClient();
  if (!supabase) throw new Error("Supabase is not configured");
  if (!path || /^https?:\/\//i.test(path)) return; // external URLs are not managed here

  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) throw new Error(error.message);
}
