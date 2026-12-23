"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import type { Dictionary } from "@/content/dictionaries/ar";
import { Icon } from "@/components/ui/Icon";

const MAX_FILES = 8;
const MAX_FILE_BYTES = 10 * 1024 * 1024;

type Attachment = {
  /** Stable across renders; the file name is not unique enough. */
  id: string;
  name: string;
  size: number;
  status: "uploading" | "done" | "failed";
  /** The R2 key, once staged. This is all the form submits. */
  key?: string;
  error?: string;
};

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Optional uploads.
 *
 * Files go straight to /api/uploads as they are chosen, and the form submits
 * only the opaque keys that come back. The bytes never pass through the Server
 * Action, which is what keeps the 1MB action body cap out of the way — that cap
 * applies to Server Actions, not Route Handlers.
 *
 * A staged object that is never submitted is reclaimed by the bucket's
 * lifecycle rule within 24 hours, so an abandoned form costs nothing.
 */
export function FileDrop({
  name,
  dict,
  error,
}: {
  /** Field name for the submitted keys. */
  name: string;
  dict: Dictionary;
  error?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Attachment[]>([]);
  const [dragging, setDragging] = useState(false);

  const copy = dict.sell.upload;

  const update = (id: string, patch: Partial<Attachment>) => {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  async function upload(file: File, id: string) {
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
        // 415 is a rejected file type, 413 too large, 429 throttled. The server
        // decides on content, so its verdict overrides anything guessed here.
        const reason =
          response.status === 415
            ? copy.errorType
            : response.status === 413
              ? copy.errorTooLarge
              : response.status === 429
                ? copy.errorTooMany
                : copy.errorGeneric;
        update(id, { status: "failed", error: reason });
        return;
      }

      const body = (await response.json()) as { file: { storedName: string } };
      update(id, { status: "done", key: body.file.storedName });
    } catch {
      update(id, { status: "failed", error: copy.errorGeneric });
    }
  }

  const add = (incoming: FileList | null) => {
    if (!incoming) return;

    const room = MAX_FILES - items.length;
    if (room <= 0) return;

    const accepted: Attachment[] = [];

    for (const file of Array.from(incoming).slice(0, room)) {
      const duplicate = items.some(
        (item) => item.name === file.name && item.size === file.size,
      );
      if (duplicate) continue;

      const id = crypto.randomUUID();

      // Checked here only to fail fast; the server enforces it regardless.
      if (file.size > MAX_FILE_BYTES) {
        accepted.push({
          id,
          name: file.name,
          size: file.size,
          status: "failed",
          error: copy.errorTooLarge,
        });
        continue;
      }

      accepted.push({ id, name: file.name, size: file.size, status: "uploading" });
      void upload(file, id);
    }

    if (accepted.length) setItems((current) => [...current, ...accepted]);
    // Let the same file be picked again after removal.
    if (inputRef.current) inputRef.current.value = "";
  };

  const remove = (id: string) =>
    setItems((current) => current.filter((item) => item.id !== id));

  const full = items.length >= MAX_FILES;

  return (
    <div className="flex flex-col gap-3">
      {/* Only staged keys are submitted — never the files themselves. */}
      {items
        .filter((item) => item.status === "done" && item.key)
        .map((item) => (
          <input key={item.id} type="hidden" name={name} value={item.key} />
        ))}

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!full) add(event.dataTransfer.files);
        }}
        onClick={() => !full && inputRef.current?.click()}
        onKeyDown={(event) => {
          if (!full && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        role="button"
        tabIndex={0}
        aria-disabled={full}
        className={cn(
          "flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
          full
            ? "cursor-not-allowed border-line bg-tint/40 opacity-60"
            : "cursor-pointer",
          !full && dragging
            ? "border-gold-500 bg-gold-100/40"
            : !full && error
              ? "border-red-300 bg-red-50/40"
              : !full &&
                "border-line bg-tint/60 hover:border-navy-900/30 hover:bg-tint",
        )}
      >
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white text-navy-900 shadow-soft">
          <Icon name="upload" className="h-6 w-6" />
        </span>
        <p className="mt-4 text-sm font-semibold text-navy-900">
          {full ? copy.full : copy.prompt}
        </p>
        <p className="mt-1.5 text-xs text-muted">{copy.hint}</p>
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,application/pdf"
        onChange={(event) => add(event.target.files)}
        className="sr-only"
        tabIndex={-1}
      />

      {items.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <li
              key={item.id}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-4 py-3",
                item.status === "failed"
                  ? "border-red-200 bg-red-50/50"
                  : "border-line bg-white",
              )}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-navy-900">
                  {item.name}
                </span>
                {item.status === "failed" ? (
                  <span className="mt-0.5 block text-xs font-medium text-red-600">
                    {item.error}
                  </span>
                ) : item.status === "uploading" ? (
                  <span className="mt-0.5 block text-xs text-muted">
                    {copy.uploading}
                  </span>
                ) : null}
              </span>

              {item.status === "uploading" ? (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-line border-t-navy-900"
                />
              ) : item.status === "done" ? (
                <span className="shrink-0 text-xs text-muted" dir="ltr">
                  {formatSize(item.size)}
                </span>
              ) : null}

              <button
                type="button"
                onClick={() => remove(item.id)}
                aria-label={`${copy.remove}: ${item.name}`}
                className="shrink-0 rounded-lg p-1.5 text-muted transition-colors hover:bg-red-50 hover:text-red-600"
              >
                <Icon name="close" className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
