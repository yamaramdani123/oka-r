"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import type { StorageBucket } from "@/types";
import { Button } from "./primitives";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/lib/utils";

const BUCKET_ACCEPT: Record<StorageBucket, string> = {
  "profile-images": "image/jpeg,image/png,image/webp,image/avif",
  "project-images": "image/jpeg,image/png,image/webp,image/avif",
  certificates: "image/jpeg,image/png,image/webp,application/pdf",
  "skill-icons": "image/jpeg,image/png,image/webp,image/svg+xml",
};

export function ImageUpload({
  bucket,
  value,
  onChange,
  label = "Image",
  hint,
  aspect = "aspect-[4/3]",
}: {
  bucket: StorageBucket;
  value: string | null;
  onChange: (url: string | null) => void;
  label?: string;
  hint?: string;
  aspect?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { error } = useToast();

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("bucket", bucket);
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body,
      });
      const result = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !result.url) {
        throw new Error(result.error || "Upload failed");
      }
      onChange(result.url);
    } catch (err) {
      error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <span className="block text-xs font-medium text-ink">{label}</span>
      <div
        className={cn(
          "relative flex w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-token bg-[var(--bg-alt)]",
          aspect,
        )}
      >
        {value ? (
          <>
            <Image
              src={value}
              alt={`${label} preview`}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 320px"
              className="object-contain p-2"
            />
            <div className="absolute right-2 top-2 flex gap-1.5">
              <Button
                size="icon"
                variant="secondary"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                aria-label="Replace image"
              >
                <ImagePlus className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="danger"
                onClick={() => onChange(null)}
                disabled={uploading}
                aria-label="Remove image"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-subtle transition hover:text-[#9B5CFF]"
          >
            {uploading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <ImagePlus className="h-6 w-6" />
            )}
            <span className="text-xs font-medium">
              {uploading ? "Uploading…" : "Click to upload"}
            </span>
            {hint && <span className="text-[11px] opacity-70">{hint}</span>}
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={BUCKET_ACCEPT[bucket]}
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
      </div>
    </div>
  );
}
