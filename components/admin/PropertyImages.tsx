"use client";

import Image from "next/image";
import { useActionState, useRef, useState } from "react";
import { adminDict } from "@/content/dictionaries/admin";
import { imageUrl, type PropertyImageRef } from "@/lib/property-images";
import { initialPropertyFormState } from "@/lib/form-state";
import {
  addPropertyImages,
  deletePropertyImage,
  movePropertyImage,
} from "@/app/actions/properties";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Icon } from "@/components/ui/Icon";

const t = adminDict.properties.form;

const MAX_IMAGES = 8;
const MAX_FILE_BYTES = 10 * 1024 * 1024;

const control =
  "inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2 text-xs font-semibold text-navy-900 transition-colors hover:border-navy-900/30 hover:bg-tint disabled:opacity-40";

/**
 * Gallery manager for one listing.
 *
 * Uploading is two steps on purpose, reusing the seller form's shape: bytes go
 * straight to /api/uploads and land in `pending/`, then the returned keys are
 * submitted to a Server Action that writes the rows and promotes the objects.
 * Nothing here ever names a bucket path — the key is opaque to this component.
 *
 * The keys are handed to the action as FormData built here rather than through
 * hidden inputs in a form. Hidden inputs would only exist after a render, so
 * submitting them means storing the keys in state and firing the submit from an
 * effect — a setState-in-effect cascade for something that is really just an
 * argument.
 */
export function PropertyImages({
  propertyId,
  images,
}: {
  propertyId: string;
  images: PropertyImageRef[];
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [state, attach, attaching] = useActionState(
    addPropertyImages,
    initialPropertyFormState,
  );

  const room = MAX_IMAGES - images.length;

  async function upload(files: FileList) {
    setUploadError(null);
    setBusy(true);

    const accepted: string[] = [];

    for (const file of Array.from(files).slice(0, Math.max(0, room))) {
      if (file.size > MAX_FILE_BYTES) {
        setUploadError(t.uploadTooLarge);
        continue;
      }

      try {
        const response = await fetch(
          `/api/uploads?name=${encodeURIComponent(file.name)}`,
          {
            method: "POST",
            body: file,
            headers: { "x-file-name": encodeURIComponent(file.name) },
          },
        );

        if (!response.ok) {
          // The server decides on content, so its verdict beats any guess here.
          setUploadError(
            response.status === 415
              ? t.uploadType
              : response.status === 413
                ? t.uploadTooLarge
                : t.uploadFailed,
          );
          continue;
        }

        const body = (await response.json()) as {
          file: { storedName: string };
        };
        accepted.push(body.file.storedName);
      } catch {
        setUploadError(t.uploadFailed);
      }
    }

    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";

    if (accepted.length) {
      const payload = new FormData();
      payload.set("id", propertyId);
      for (const key of accepted) payload.append("images", key);
      attach(payload);
    }
  }

  const notice = uploadError ?? (state.status === "error" ? state.notice : null);

  return (
    <div>
      <h2 className="text-sm font-bold text-navy-900">{t.images}</h2>

      {images.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-line py-10 text-center text-xs text-muted">
          {t.imagesEmpty}
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {images.map((image, index) => {
            const src = imageUrl(image, "full");

            return (
              <li
                key={image.id}
                className="flex items-center gap-3 rounded-lg border border-line p-2"
              >
                <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded bg-tint">
                  {src ? (
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  ) : null}
                </div>

                <div className="min-w-0 flex-1 text-xs text-muted">
                  {index === 0 ? (
                    <span className="font-semibold text-navy-900">
                      {t.imagesPrimary}
                    </span>
                  ) : null}
                  {image.source === "STATIC" ? (
                    <span className="block">{t.imagesStatic}</span>
                  ) : null}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <form action={movePropertyImage}>
                    <input type="hidden" name="imageId" value={image.id} />
                    <input type="hidden" name="direction" value="up" />
                    <button
                      type="submit"
                      className={control}
                      disabled={index === 0}
                      aria-label={t.imagesUp}
                    >
                      <Icon name="arrow" className="h-3.5 w-3.5 -rotate-90" />
                    </button>
                  </form>

                  <form action={movePropertyImage}>
                    <input type="hidden" name="imageId" value={image.id} />
                    <input type="hidden" name="direction" value="down" />
                    <button
                      type="submit"
                      className={control}
                      disabled={index === images.length - 1}
                      aria-label={t.imagesDown}
                    >
                      <Icon name="arrow" className="h-3.5 w-3.5 rotate-90" />
                    </button>
                  </form>

                  <form action={deletePropertyImage}>
                    <input type="hidden" name="imageId" value={image.id} />
                    <ConfirmButton
                      message={t.imagesRemoveConfirm}
                      className={`${control} border-red-200 text-red-700 hover:border-red-400 hover:bg-red-50`}
                    >
                      <Icon name="close" className="h-3.5 w-3.5" />
                      <span className="sr-only">{t.imagesRemove}</span>
                    </ConfirmButton>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(event) => {
          if (event.target.files?.length) void upload(event.target.files);
        }}
      />

      <button
        type="button"
        className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-navy-900/25 bg-white px-4 text-sm font-semibold text-navy-900 transition-colors hover:bg-tint disabled:opacity-40"
        disabled={busy || attaching || room <= 0}
        onClick={() => inputRef.current?.click()}
      >
        <Icon name="upload" className="h-4 w-4" />
        {busy || attaching ? t.imagesUploading : t.imagesAdd}
      </button>

      {notice ? (
        <p className="mt-3 text-xs font-semibold text-red-700">{notice}</p>
      ) : null}

      <p className="mt-4 text-xs leading-relaxed text-muted">{t.imagesNote}</p>
    </div>
  );
}
