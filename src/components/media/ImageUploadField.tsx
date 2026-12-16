"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ROADIX_EASE } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api-client";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  type SignedUploadParams,
  type UploadedImage,
  type UploadFolder,
} from "@/shared/validators/uploads";

interface ImageUploadFieldProps {
  id: string;
  label: string;
  hint?: string;
  folder: UploadFolder;
  maxFiles?: number;
  value: UploadedImage[];
  onChange: (next: UploadedImage[]) => void;
}

export function ImageUploadField({
  id,
  label,
  hint,
  folder,
  maxFiles = 1,
  value,
  onChange,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remaining = Math.max(0, maxFiles - value.length);

  async function handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    setError(null);

    if (files.length > remaining) {
      setError(`You can upload at most ${maxFiles} image${maxFiles > 1 ? "s" : ""}.`);
      return;
    }

    for (const file of files) {
      if (
        !ALLOWED_IMAGE_MIME_TYPES.includes(
          file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number],
        )
      ) {
        setError("Only JPG, PNG, and WebP images are supported.");
        return;
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        setError("Each image must be 5 MB or smaller.");
        return;
      }
    }

    setUploading(true);
    try {
      const uploaded: UploadedImage[] = [];

      for (const file of files) {
        const signed = await apiFetch<SignedUploadParams>("/api/v1/uploads/sign", {
          method: "POST",
          body: JSON.stringify({ folder }),
        });

        const formData = new FormData();
        formData.append("file", file);
        formData.append("api_key", signed.apiKey);
        formData.append("timestamp", String(signed.timestamp));
        formData.append("signature", signed.signature);
        formData.append("folder", signed.folder);
        formData.append("allowed_formats", signed.allowedFormats);

        const cloudRes = await fetch(signed.uploadUrl, {
          method: "POST",
          body: formData,
        });

        const cloudJson = (await cloudRes.json().catch(() => null)) as {
          public_id?: string;
          secure_url?: string;
          error?: { message?: string };
        } | null;

        if (!cloudRes.ok || !cloudJson?.public_id || !cloudJson.secure_url) {
          throw new Error(
            cloudJson?.error?.message ?? "Cloudinary image upload failed.",
          );
        }

        uploaded.push({
          publicId: cloudJson.public_id,
          secureUrl: cloudJson.secure_url,
        });
      }

      onChange([...value, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not upload image.");
    } finally {
      setUploading(false);
    }
  }

  function handleRemove(publicId: string) {
    onChange(value.filter((item) => item.publicId !== publicId));
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block font-tech text-xs font-medium tracking-[0.09em] text-roadix-navy uppercase"
        >
          {label}
        </label>
        <span className="font-mono text-xs font-medium text-muted-foreground">
          {value.length} / {maxFiles}
        </span>
      </div>

      {value.length > 0 ? (
        <div className="grid grid-cols-3 gap-2.5">
          <AnimatePresence>
            {value.map((img) => (
              <motion.div
                key={img.publicId}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.22, ease: ROADIX_EASE }}
                className="relative aspect-4/3 overflow-hidden border border-roadix-navy/20 bg-muted"
              >
                <Image
                  src={img.secureUrl}
                  alt="Uploaded preview"
                  fill
                  sizes="160px"
                  className="object-cover"
                />
                <button
                  type="button"
                  aria-label="Remove uploaded image"
                  onClick={() => handleRemove(img.publicId)}
                  className="absolute top-1.5 right-1.5 inline-flex h-6 w-6 cursor-pointer items-center justify-center bg-roadix-navy-deep/90 text-white transition hover:bg-roadix-red"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : null}

      {remaining > 0 ? (
        <div>
          <input
            ref={inputRef}
            id={id}
            type="file"
            accept={ALLOWED_IMAGE_MIME_TYPES.join(",")}
            multiple={maxFiles > 1}
            onChange={(e) => void handleFileSelect(e)}
            className="sr-only"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            loading={uploading}
            onClick={() => inputRef.current?.click()}
          >
            <ImagePlus className="h-4 w-4 text-roadix-navy" aria-hidden="true" />
            {uploading ? "Uploading..." : `Upload Photo${maxFiles > 1 ? "s" : ""}`}
          </Button>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-xs font-medium text-roadix-red">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
