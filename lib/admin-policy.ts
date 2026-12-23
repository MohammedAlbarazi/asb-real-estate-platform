export const OWNER_ID = "initial-owner";
export type AdminIdentity = { id: string; sub: string; role: string };
export function isOwner(user: AdminIdentity | null): boolean {
  return user?.id === OWNER_ID && user.role === "OWNER";
}
export function normalizeUsername(value: string): string { return value.trim().toLowerCase(); }
export function validUsername(value: string): boolean { return /^[a-z0-9][a-z0-9._-]{2,39}$/.test(value); }
export function validNewPassword(value: string): boolean { return value.length >= 15 && value.length <= 128; }
