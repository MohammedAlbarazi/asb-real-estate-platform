"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { clientKey } from "@/lib/rate-limit";
import {
  checkRateLimit,
  clearRateLimit,
  endSession,
  requireSession,
  startSession,
  verifyCredentials,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import { RECORD_STATUSES } from "@/lib/options";
import { auditChange, recordActivity } from "@/lib/activity";
import { normalizeUsername } from "@/lib/admin-policy";
// A "use server" module may only export async functions — see lib/form-state.
import type { LoginState } from "@/lib/form-state";

/** Only ever redirect within /admin — an open redirect here would be a gift. */
function safeNext(value: string): string {
  return value.startsWith("/admin") && !value.startsWith("//")
    ? value
    : "/admin";
}

export async function login(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const username = String(formData.get("username") ?? "");
  const password = String(formData.get("password") ?? "");
  const next = safeNext(String(formData.get("next") ?? "/admin"));

  const key = clientKey(await headers());

  if (!(await checkRateLimit(key))) {
    return { error: "rate" };
  }

  const user = await verifyCredentials(username, password);
  if (!user) {
    await recordActivity(null, "LOGIN", "FAILED", undefined, { attemptedUsername: normalizeUsername(username).slice(0, 40) });
    return { error: "invalid" };
  }

  await clearRateLimit(key);
  await auditChange({ id: user.id, sub: user.username, role: user.role }, "LOGIN", user.id, undefined, () => startSession(user));

  // redirect() throws internally — must stay outside any try/catch.
  redirect(next);
}

export async function logout(): Promise<void> {
  const actor = await requireSession();
  if (actor) await auditChange(actor, "LOGOUT", actor.id, undefined, endSession);
  else await endSession();
  redirect("/admin/login");
}

export async function updateRecordStatus(formData: FormData): Promise<void> {
  // A Server Action is a public endpoint of its own and always had to check
  // for itself. With proxy.ts gone, this is the only check in front of it.
  const session = await requireSession();
  if (!session) redirect("/admin/login");

  const kind = String(formData.get("kind"));
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));

  if (!(RECORD_STATUSES as readonly string[]).includes(status)) return;
  if (!id) return;

  const db = await getDb();

  if (kind === "inquiry") {
    const before = await db.buyerInquiry.findUnique({ where: { id }, select: { status: true } });
    await auditChange(session, "INQUIRY_STATUS", id, before,
      () => db.buyerInquiry.update({ where: { id }, data: { status }, select: { status: true } }), async result => result);
  } else if (kind === "submission") {
    const before = await db.sellerSubmission.findUnique({ where: { id }, select: { status: true } });
    await auditChange(session, "SUBMISSION_STATUS", id, before,
      () => db.sellerSubmission.update({ where: { id }, data: { status }, select: { status: true } }), async result => result);
  } else {
    return;
  }

  revalidatePath("/admin", "layout");
}
