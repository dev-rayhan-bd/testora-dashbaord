"use client";

import { MB, type ImageFieldState } from "@/lib/image-field";
import { cn } from "@/lib/utils";
import { ImagePlus, RotateCcw, Trash2, Upload } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef } from "react";
import { toast } from "sonner";

type Props = {
  label: string;
  value: ImageFieldState;
  onChange: (next: ImageFieldState) => void;
  maxBytes: number;
  compact?: boolean;
  disabled?: boolean;
};

export default function ImageReplaceField({
  label,
  value,
  onChange,
  maxBytes,
  compact = false,
  disabled = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Local preview only exists while a file is pending; it is revoked as soon as the file
  // changes or is cleared (e.g. after a successful save resets state from the server).
  const localPreview = useMemo(() => (value.file ? URL.createObjectURL(value.file) : null), [value.file]);
  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const previewUrl = localPreview ?? (value.remove ? null : value.serverUrl);
  const maxLabel = `${Math.round(maxBytes / MB)}MB`;

  const pickFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (file.size > maxBytes) {
      toast.error(`${label} must be ${maxLabel} or smaller.`);
      return;
    }
    onChange({ ...value, file, remove: false });
  };

  const statusText = value.file
    ? value.serverUrl
      ? "New image will replace the current one on save"
      : "New image will be uploaded on save"
    : value.remove
      ? "Current image will be removed on save"
      : null;

  return (
    <div>
      <span className="mb-1 block text-xs font-medium text-[#587189]">{label}</span>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        disabled={disabled}
        onChange={(e) => {
          pickFile(e.target.files?.[0]);
          e.target.value = ""; // allow re-picking the same file
        }}
      />

      {previewUrl ? (
        <div className="space-y-2">
          <div className="overflow-hidden rounded-md border border-[#dce7f2] bg-white">
            <Image
              src={previewUrl}
              alt={`${label} preview`}
              width={800}
              height={440}
              unoptimized
              className={cn("w-full object-contain", compact ? "h-24" : "h-44")}
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={disabled}
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-[#dce7f2] bg-white px-2 text-[11px] font-medium text-[#587189] hover:bg-[#f8fbff]"
            >
              <Upload className="h-3 w-3" />
              Replace
            </button>
            {value.file ? (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange({ ...value, file: null })}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-[#dce7f2] bg-white px-2 text-[11px] font-medium text-[#587189] hover:bg-[#f8fbff]"
              >
                <RotateCcw className="h-3 w-3" />
                {value.serverUrl ? "Keep current" : "Discard"}
              </button>
            ) : (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange({ ...value, remove: true })}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-[#dce7f2] bg-white px-2 text-[11px] font-medium text-[#c05050] hover:bg-[#fff5f5]"
              >
                <Trash2 className="h-3 w-3" />
                Remove
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-1.5">
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className={cn(
              "flex w-full flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-[#c8d9ea] bg-[#f3f8fd] text-center hover:bg-[#edf4fb]",
              compact ? "p-2" : "p-4"
            )}
          >
            <ImagePlus className="h-4 w-4 text-[#9ab0c3]" />
            <span className="text-[11px] text-[#7e95ab]">Click to upload (max {maxLabel})</span>
          </button>
          {value.remove && value.serverUrl && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange({ ...value, remove: false })}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-[#dce7f2] bg-white px-2 text-[11px] font-medium text-[#587189] hover:bg-[#f8fbff]"
            >
              <RotateCcw className="h-3 w-3" />
              Undo remove
            </button>
          )}
        </div>
      )}

      {statusText && <p className="mt-1 text-[11px] text-[#c48a2e]">{statusText}</p>}
    </div>
  );
}
