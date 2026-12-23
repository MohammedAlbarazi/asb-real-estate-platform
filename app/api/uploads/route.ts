import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { allowPublicUpload } from "@/lib/rate-limit";
import {
  MAX_FILE_BYTES,
  UploadRejected,
  stagePendingUpload,
} from "@/lib/storage";

/**
 * Public upload endpoint, used by the seller form before it submits.
 *
 * Not a Server Action, so the 1MB action body cap does not apply — that limit
 * governs Server Actions only.
 *
 * Anonymous by necessity: sellers are not logged in. What bounds it is a
 * per-IP daily allowance plus the `pending/` lifecycle rule, which reclaims
 * anything never attached to a submission. There is no Turnstile check here
 * because its tokens are single-use and a seller uploads several files per
 * listing; the form submission that actually writes the row does verify one.
 *
 * An admin skips that allowance. The same endpoint backs the property gallery,
 * and the counter is keyed by IP: an admin filling in listings from the office
 * would otherwise burn the daily budget and lock out real sellers sharing that
 * address. A logged-in session is already an accountable identity, which is
 * what the allowance exists to substitute for.
 */
export async function POST(request: Request) {
  const session = await requireSession();
  if (!session && !(await allowPublicUpload(request.headers))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  if (!request.body) {
    return NextResponse.json({ error: "Empty body" }, { status: 400 });
  }

  // A declared length is required: it lets the size limit be enforced before a
  // single byte is stored, rather than after. The stream is still counted while
  // it passes through, so a false declaration fails mid-transfer.
  const declared = Number(request.headers.get("content-length"));
  if (!Number.isInteger(declared) || declared <= 0) {
    return NextResponse.json(
      { error: "Content-Length required" },
      { status: 411 },
    );
  }
  if (declared > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "File exceeds the maximum size", maxBytes: MAX_FILE_BYTES },
      { status: 413 },
    );
  }

  // Header values are latin-1, so an Arabic filename sent raw arrives as
  // mojibake and would display that way in the admin list. Clients send it
  // percent-encoded; decoding failures fall back to the raw value rather than
  // rejecting an upload over a cosmetic field.
  const rawName =
    request.headers.get("x-file-name") ??
    new URL(request.url).searchParams.get("name") ??
    "file";

  let originalName = rawName;
  try {
    originalName = decodeURIComponent(rawName);
  } catch {
    // Not percent-encoded, or malformed — keep what was sent.
  }

  try {
    const stored = await stagePendingUpload(
      request.body as ReadableStream<Uint8Array>,
      declared,
      originalName,
    );
    // Staged, not committed: nothing references it yet, and the bucket's
    // lifecycle rule reclaims it within 24h if no row ever does.
    return NextResponse.json({ status: "staged", file: stored }, { status: 201 });
  } catch (error) {
    if (error instanceof UploadRejected) {
      return NextResponse.json(
        { error: error.message, reason: error.reason },
        { status: error.reason === "size" ? 413 : 415 },
      );
    }
    console.error("[uploads] staging failed", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
