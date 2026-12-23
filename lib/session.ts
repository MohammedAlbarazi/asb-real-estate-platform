import { createHash, randomBytes } from "node:crypto";
export const SESSION_COOKIE = "asb_admin_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;
export function newSessionToken(): string { return randomBytes(32).toString("hex"); }
export function sessionHash(token: string): string | null {
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  return createHash("sha256").update(token).digest("hex");
}
