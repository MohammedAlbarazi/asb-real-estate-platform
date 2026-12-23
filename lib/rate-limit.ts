import { getDb } from "@/lib/db";

/**
 * Shared throttling.
 *
 * Two mechanisms, each doing what it is good at:
 *
 *   burst   Cloudflare's edge rate limiter. Rejects floods at the edge with no
 *           database write, but its window maxes out at 60 seconds, so it
 *           bounds rate and not total volume.
 *   window  A counter in D1 over an arbitrary period. Costs a write, but can
 *           express "20 per day", which is what actually caps how much an
 *           anonymous caller can push into billed storage.
 *
 * The burst gate runs first precisely so that a flood never reaches the write.
 */

/**
 * Identifies the caller.
 *
 * Cloudflare sets `CF-Connecting-IP` at the edge and a client cannot forge it.
 * `X-Forwarded-For` is unusable: Cloudflare *appends* to it, so its leftmost
 * entry is whatever the client chose to send.
 *
 * A missing header means we aren't behind Cloudflare (local dev). Everything
 * then shares one bucket, which is deliberately the strict direction: traffic
 * we cannot attribute is limited collectively rather than not at all.
 */
export function clientKey(headers: Headers): string {
  return headers.get("cf-connecting-ip") ?? "unidentified";
}

/**
 * Counts a hit against a namespaced bucket and reports whether it is still
 * within allowance.
 *
 * The only raw SQL in the codebase, and deliberate: Prisma's `upsert` compiles
 * to read-then-write, which races, and D1 has no interactive transaction to
 * wrap it in. Concurrent callers must not all observe the same count and all be
 * admitted. Values are bound by the tagged template, not interpolated — this is
 * not a licence for raw SQL elsewhere.
 */
export async function consume(
  namespace: string,
  key: string,
  max: number,
  windowSeconds: number,
): Promise<boolean> {
  const db = await getDb();
  const bucket = `${namespace}:${key}`;
  const now = Math.floor(Date.now() / 1000);
  const resetAt = now + windowSeconds;

  const rows = await db.$queryRaw<Array<{ count: number }>>`
    INSERT INTO "RateLimitBucket" ("key", "count", "resetAt")
    VALUES (${bucket}, 1, ${resetAt})
    ON CONFLICT("key") DO UPDATE SET
      "count"   = CASE WHEN "RateLimitBucket"."resetAt" <= ${now}
                       THEN 1 ELSE "RateLimitBucket"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimitBucket"."resetAt" <= ${now}
                       THEN ${resetAt} ELSE "RateLimitBucket"."resetAt" END
    RETURNING "count"
  `;

  return Number(rows[0]?.count ?? 1) <= max;
}

/** Forgets a bucket — used after a successful login so a real user isn't stuck. */
export async function release(namespace: string, key: string): Promise<void> {
  const db = await getDb();
  await db.rateLimitBucket.deleteMany({ where: { key: `${namespace}:${key}` } });
}

/**
 * The edge limiter, or null when it isn't bound — local dev, or a deployment
 * where the binding was not configured. Absent means the burst gate is skipped;
 * the D1 window below still applies, so the surface is never left unguarded.
 */
async function burstLimiter(): Promise<RateLimit | null> {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    return env.FORM_BURST ?? null;
  } catch {
    return null;
  }
}

/** Generous for a person, restrictive for a script. */
const FORM_MAX_PER_DAY = 20;
/**
 * Uploads get their own allowance rather than sharing the form budget: a seller
 * may attach up to MAX_FILES per submission, so charging each file against the
 * same counter would let one legitimate listing exhaust the day.
 */
const UPLOAD_MAX_PER_DAY = 60;
const ONE_DAY = 24 * 60 * 60;

/**
 * Gate for the public forms. Both mechanisms must pass.
 *
 * These endpoints are unauthenticated by design, so this is the only thing
 * standing between an anonymous caller and rows in D1 plus objects in R2.
 */
export async function allowPublicSubmission(headers: Headers): Promise<boolean> {
  const key = clientKey(headers);

  const burst = await burstLimiter();
  if (burst) {
    const { success } = await burst.limit({ key });
    if (!success) return false;
  }

  return consume("form", key, FORM_MAX_PER_DAY, ONE_DAY);
}

/**
 * Gate for the public upload endpoint.
 *
 * Deliberately not Turnstile-gated. Turnstile tokens are single-use, and a
 * seller uploads several files before submitting, so one solved challenge
 * cannot cover N uploads — issuing a signed upload ticket after the challenge
 * would be the way to do it, and is not built. Instead the exposure is bounded
 * by this counter and by the `pending/` lifecycle rule, which expires anything
 * never attached to a submission within 24 hours. The form itself, where the
 * row is actually written, does verify Turnstile.
 */
export async function allowPublicUpload(headers: Headers): Promise<boolean> {
  const key = clientKey(headers);

  const burst = await burstLimiter();
  if (burst) {
    const { success } = await burst.limit({ key });
    if (!success) return false;
  }

  return consume("upload", key, UPLOAD_MAX_PER_DAY, ONE_DAY);
}
