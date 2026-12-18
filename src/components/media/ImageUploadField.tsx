"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AlertCircle, CheckCircle2, ImagePlus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ROADIX_EASE } from "@/components/motion/Reveal";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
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
  onUploadingChange?: (uploading: boolean) => void;
}

export function ImageUploadField({
  id,
  label,
  hint = "Photos help the mechanic bring the right tools (optional).",
  folder,
  maxFiles = 1,
  value,
  onChange,
  onUploadingChange,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const reducedMotion = usePrefersReducedMotion();

  const remaining = Math.max(0, maxFiles - value.length);

  async function handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    setError(null);

    if (files.length > remaining) {
      setError(`You can upload at most ${maxFiles} photo${maxFiles > 1 ? "s" : ""}.`);
      return;
    }

    for (const file of files) {
      if (
        !ALLOWED_IMAGE_MIME_TYPES.includes(
          file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number],
        )
      ) {
        setError("Only JPG, PNG, and WebP photos are supported.");
        return;
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        setError("Each photo must be 5 MB or smaller.");
        return;
      }
    }

    setUploading(true);
    onUploadingChange?.(true);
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
            cloudJson?.error?.message ?? "Photo upload failed. Please try again.",
          );
        }

        uploaded.push({
          publicId: cloudJson.public_id,
          secureUrl: cloudJson.secure_url,
        });
      }

      onChange([...value, ...uploaded]);
      toast({
        title: uploaded.length > 1 ? "Photos uploaded" : "Photo uploaded",
        description:
          uploaded.length > 1
            ? `${uploaded.length} breakdown photos attached for your mechanic.`
            : "Breakdown photo attached for your mechanic.",
        variant: "success",
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not upload photo. Please try again.";
      setError(message);
      toast({
        title: "Upload failed",
        description: message,
        variant: "error",
      });
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  }

  function handleRemove(publicId: string) {
    onChange(value.filter((item) => item.publicId !== publicId));
    toast({
      title: "Photo removed",
      description: "You can attach another photo anytime.",
      variant: "info",
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block font-sans text-sm font-semibold text-roadix-navy"
        >
          {label}
        </label>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 font-sans text-xs font-semibold text-slate-600">
          {value.length > 0 ? (
            <CheckCircle2 className="h-3.5 w-3.5 text-status-success-ink" aria-hidden="true" />
          ) : null}
          {value.length} of {maxFiles} added
        </span>
      </div>

      {value.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <AnimatePresence>
            {value.map((img, index) => (
              <motion.div
                key={img.publicId}
                layout={!reducedMotion}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                transition={{ duration: reducedMotion ? 0.12 : 0.22, ease: ROADIX_EASE }}
                className="relative aspect-4/3 overflow-hidden rounded-2xl border border-roadix-navy/15 bg-muted shadow-soft-xs"
              >
                <Image
                  src={img.secureUrl}
                  alt={`Uploaded breakdown photo ${index + 1}`}
                  fill
                  sizes="160px"
                  className="object-cover"
                />
                <button
                  type="button"
                  aria-label={`Remove uploaded photo ${index + 1}`}
                  onClick={() => handleRemove(img.publicId)}
                  className="absolute top-2 right-2 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-roadix-navy-deep/90 text-white shadow-soft-sm transition hover:bg-roadix-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : null}

      {remaining > 0 ? (
        <div className="rounded-2xl border border-dashed border-roadix-navy/25 bg-slate-50/75 p-4 transition-colors hover:border-roadix-navy/45 hover:bg-roadix-navy-soft/25">
          <input
            ref={inputRef}
            id={id}
            type="file"
            accept={ALLOWED_IMAGE_MIME_TYPES.join(",")}
            multiple={maxFiles > 1}
            onChange={(e) => void handleFileSelect(e)}
            className="sr-only"
          />
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-roadix-navy/15 bg-white text-roadix-navy shadow-soft-xs"
                aria-hidden="true"
              >
                <ImagePlus className="h-4 w-4" />
              </span>
              <div className="text-xs leading-relaxed text-slate-600">
                <p className="font-semibold text-roadix-navy-deep">
                  {uploading
                    ? "Uploading your photo securely..."
                    : "Attach a clear photo of the issue"}
                </p>
                <p>JPG, PNG, or WebP up to 5 MB each</p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="md"
              loading={uploading}
              onClick={() => inputRef.current?.click()}
              className="w-full shrink-0 sm:w-auto"
            >
              <ImagePlus className="h-4 w-4 text-current" aria-hidden="true" />
              {uploading
                ? "Uploading..."
                : `Add Photo${maxFiles > 1 ? "s" : ""}`}
            </Button>
          </div>
        </div>
      ) : null}

      {uploading ? (
        <p
          role="status"
          className="flex items-center gap-1.5 text-xs font-medium text-roadix-navy"
        >
          Uploading your photo securely...
        </p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-roadix-red-dark"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p className="text-xs text-slate-600">{hint}</p>
      ) : null}
    </div>
  );
}
