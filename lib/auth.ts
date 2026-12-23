import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getDb } from "./db";
import { consume, release } from "./rate-limit";
import { DUMMY_HASH, verifyPassword } from "./password";
import { isOwner, normalizeUsername, OWNER_ID, type AdminIdentity } from "./admin-policy";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, newSessionToken, sessionHash } from "./session";

export async function verifyCredentials(rawUsername: string, password: string) {
  if (rawUsername.length > 128 || password.length > 128) return null;
  const username = normalizeUsername(rawUsername);
  const db = await getDb();
  let user = await db.adminUser.findUnique({ where: { username } });
  // Bootstrap only after proving the existing owner's credentials. Once the
  // fixed owner exists, environment credentials cannot reset or bypass it.
  const ownerName = normalizeUsername(process.env.ADMIN_USERNAME ?? "admin");
  if (!user && username === ownerName && !(await db.adminUser.findUnique({ where: { id: OWNER_ID } }))) {
    const hash = process.env.ADMIN_PASSWORD_HASH ?? DUMMY_HASH;
    if (verifyPassword(password, hash)) {
      user = await db.adminUser.upsert({
        where: { id: OWNER_ID }, update: {},
        create: { id: OWNER_ID, username, passwordHash: hash, role: "OWNER" },
      });
    }
  }
  const valid = verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  return valid && user?.enabled && ["EDITOR", "OWNER"].includes(user.role) ? user : null;
}
export async function startSession(user: { id: string; sessionVersion: number }): Promise<void> {
  const db = await getDb();
  const token = newSessionToken();
  const now = Math.floor(Date.now() / 1000);
  await db.adminSession.deleteMany({ where: { expiresAt: { lte: now } } });
  await db.adminSession.create({ data: {
    tokenHash: sessionHash(token)!, userId: user.id, version: user.sessionVersion,
    expiresAt: now + SESSION_MAX_AGE_SECONDS,
  } });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: SESSION_MAX_AGE_SECONDS,
  });
}
export async function endSession(): Promise<void> {
  const store = await cookies();
  const hash = sessionHash(store.get(SESSION_COOKIE)?.value ?? "");
  if (hash) await (await getDb()).adminSession.deleteMany({ where: { tokenHash: hash } });
  store.delete(SESSION_COOKIE);
}
export async function requireSession(): Promise<AdminIdentity | null> {
  const hash = sessionHash((await cookies()).get(SESSION_COOKIE)?.value ?? "");
  if (!hash) return null;
  const session = await (await getDb()).adminSession.findUnique({
    where: { tokenHash: hash }, include: { user: true },
  });
  if (!session || session.expiresAt <= Math.floor(Date.now() / 1000) ||
      !session.user.enabled || session.version !== session.user.sessionVersion ||
      !["OWNER", "EDITOR"].includes(session.user.role)) return null;
  return { id: session.user.id, sub: session.user.username, role: session.user.role };
}
export async function requireOwner(): Promise<AdminIdentity> {
  const user = await requireSession();
  if (!user) redirect("/admin/login");
  if (!isOwner(user)) notFound();
  return user;
}
export async function checkRateLimit(key: string): Promise<boolean> { return consume("login", key, 8, 10 * 60); }
export async function clearRateLimit(key: string): Promise<void> { await release("login", key); }
