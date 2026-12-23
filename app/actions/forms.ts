"use server";

import { headers } from "next/headers";
import { getDb } from "@/lib/db";
import { allowPublicSubmission } from "@/lib/rate-limit";
import { TURNSTILE_FIELD, verifyTurnstile } from "@/lib/turnstile";
import { TURNSTILE_ACTIONS } from "@/lib/turnstile-config";
import { defaultLocale, getDictionary, isLocale } from "@/lib/i18n";
import {
  buildBuyerSchema,
  buildSellerSchema,
  fieldErrors,
} from "@/lib/validation";
import {
  MAX_FILES,
  UploadRejected,
  describePending,
  discardPendingUpload,
  promoteUpload,
  type StoredFile,
} from "@/lib/storage";
// A "use server" module may only export async functions, so the state shape
// and its initial value live in lib/form-state.ts.
import type { FormState } from "@/lib/form-state";

function dictionaryFor(formData: FormData) {
  const raw = String(formData.get("locale") ?? "");
  return getDictionary(isLocale(raw) ? raw : defaultLocale);
}

/** FormData values arrive as strings; Zod does the coercion and validation. */
function toObject(formData: FormData): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") result[key] = value;
  }
  return result;
}

export async function submitBuyerInquiry(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const dict = dictionaryFor(formData);

  // Unauthenticated by design, so this is the only thing between an anonymous
  // caller and unbounded rows in the database. Checked before validation so a
  // flood costs as little as possible.
  const requestHeaders = await headers();

  if (!(await allowPublicSubmission(requestHeaders))) {
    return { status: "error", errors: {}, notice: dict.form.rateLimited };
  }

  // Checked after the cheap limiter and before any parsing, so a bot without a
  // solved challenge costs one outbound request and nothing else.
  const verified = await verifyTurnstile(
    formData.get(TURNSTILE_FIELD)?.toString(),
    TURNSTILE_ACTIONS.buyer,
    requestHeaders.get("cf-connecting-ip"),
  );
  if (!verified) {
    return { status: "error", errors: {}, notice: dict.form.challengeFailed };
  }

  const parsed = buildBuyerSchema(dict.form.validation).safeParse(
    toObject(formData),
  );

  if (!parsed.success) {
    return { status: "error", errors: fieldErrors(parsed.error) };
  }

  try {
    const db = await getDb();
    await db.buyerInquiry.create({ data: parsed.data });
    return { status: "success", errors: {} };
  } catch (error) {
    console.error("[submitBuyerInquiry]", error);
    return { status: "error", errors: {} };
  }
}

export async function submitSellerSubmission(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const dict = dictionaryFor(formData);
  const messages = dict.form.validation;

  // Checked before anything else: this action writes objects to billed storage
  // as well as rows, so a flood must be turned away before it costs money.
  const requestHeaders = await headers();

  if (!(await allowPublicSubmission(requestHeaders))) {
    return { status: "error", errors: {}, notice: dict.form.rateLimited };
  }

  // Checked after the cheap limiter and before any parsing, so a bot without a
  // solved challenge costs one outbound request and nothing else.
  const verified = await verifyTurnstile(
    formData.get(TURNSTILE_FIELD)?.toString(),
    TURNSTILE_ACTIONS.seller,
    requestHeaders.get("cf-connecting-ip"),
  );
  if (!verified) {
    return { status: "error", errors: {}, notice: dict.form.challengeFailed };
  }

  const parsed = buildSellerSchema(messages).safeParse(toObject(formData));

  if (!parsed.success) {
    return { status: "error", errors: fieldErrors(parsed.error) };
  }

  // Uploads are optional, and the bytes are already in R2: the browser sent
  // them to /api/uploads while the visitor filled the form in, and submits only
  // the opaque keys. That keeps the file bytes off this action entirely, which
  // is what takes the 1MB Server Action body cap out of the picture.
  const keys = formData
    .getAll("fileKeys")
    .map((entry) => String(entry).trim())
    .filter(Boolean);

  if (keys.length > MAX_FILES) {
    return { status: "error", errors: { files: messages.tooManyFiles } };
  }

  const staged: StoredFile[] = [];

  try {
    // Every attribute comes from the staged object, never from the form: the
    // client's only input is the key. A key that names nothing staged — expired,
    // already claimed, or invented — fails here rather than producing a row
    // pointing at bytes that do not exist.
    for (const key of keys) {
      const described = await describePending(key);
      if (!described) {
        return { status: "error", errors: { files: messages.fileMissing } };
      }
      staged.push(described);
    }

    const db = await getDb();
    await db.sellerSubmission.create({
      data: {
        ...parsed.data,
        files: staged.length ? { create: staged } : undefined,
      },
    });

    // Only once the row exists do the objects become permanent. Promotion after
    // the commit is what closes L3: the previous order wrote bytes first, so a
    // failed insert stranded them forever.
    await Promise.all(staged.map((file) => promoteUpload(file.storedName)));

    return { status: "success", errors: {} };
  } catch (error) {
    // Reclaim immediately rather than waiting on the 24h lifecycle rule.
    await Promise.allSettled(
      staged.map((file) => discardPendingUpload(file.storedName)),
    );

    if (error instanceof UploadRejected) {
      return {
        status: "error",
        errors: {
          files: error.reason === "size" ? messages.fileTooLarge : messages.fileType,
        },
      };
    }

    console.error("[submitSellerSubmission]", error);
    return { status: "error", errors: {} };
  }
}
