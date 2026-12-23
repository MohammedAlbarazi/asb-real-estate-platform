#!/usr/bin/env node
/**
 * Prints a scrypt hash for an admin password.
 *
 *   npm run admin:hash -- "your-password-here"
 *
 * Paste the printed value into ADMIN_PASSWORD_HASH in .env.
 * Format: scrypt:<salt-hex>:<derived-key-hex>
 *
 * The separator is ":" rather than "$" on purpose — Next.js expands `$NAME`
 * references inside .env, which would silently eat part of a "$"-separated
 * hash and produce a login that fails for no visible reason.
 */
import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];

if (!password) {
  console.error('Usage: npm run admin:hash -- "your-password-here"');
  process.exit(1);
}

if (password.length < 8) {
  console.error("Choose a password of at least 8 characters.");
  process.exit(1);
}

const salt = randomBytes(16);
const derived = scryptSync(password, salt, 64);

console.log(`scrypt:${salt.toString("hex")}:${derived.toString("hex")}`);
