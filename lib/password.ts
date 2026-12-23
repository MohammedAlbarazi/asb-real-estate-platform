import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  return `scrypt:${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`;
}
export function verifyPassword(password: string, stored: string): boolean {
  if (password.length > 128) return false;
  const parts = stored.trim().split(/[:$]/);
  if (parts.length !== 3 || parts[0] !== "scrypt" ||
      !/^[a-f0-9]{32}$/i.test(parts[1]) || !/^[a-f0-9]{128}$/i.test(parts[2])) return false;
  const actual = scryptSync(password, Buffer.from(parts[1], "hex"), 64);
  return timingSafeEqual(Buffer.from(parts[2], "hex"), actual);
}
export const DUMMY_HASH = `scrypt:${"0".repeat(32)}:${"0".repeat(128)}`;
