import type { PrismaClient } from "@prisma/client";

/**
 * The client is built on first use, never while this module is evaluating.
 *
 * On Workers, bindings like D1 arrive on the per-request `env` and do not
 * exist at module scope, so a client constructed at import time would have
 * nothing to connect to.
 */
const globalForPrisma = globalThis as unknown as {
  prisma?: Promise<PrismaClient>;
};

/**
 * The D1 binding when running on Workers, or null everywhere else.
 *
 * Reaching the Cloudflare context throws outside a Worker — under `next dev`,
 * the seed script, `prisma studio` — and that throw is the signal to fall back
 * to local SQLite, not an error worth surfacing.
 */
async function getD1(): Promise<D1Database | null> {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    return env.DB ?? null;
  } catch {
    return null;
  }
}

async function createClient(): Promise<PrismaClient> {
  const d1 = await getD1();

  if (d1) {
    // Deliberately `@prisma/client/wasm.js` — the file, not the package root.
    //
    // Prisma's export map lists its conditions in the order `node`,
    // `edge-light`, `workerd`, ... and conditions resolve in *declaration*
    // order, first match wins. Every bundler in this pipeline has `node`
    // active — esbuild implies it from `platform: "node"`, which the adapter
    // uses regardless of the `workerd` condition it adds — so the package root
    // always resolves to the Node build and its *native* query engine. That
    // engine is a `.node` binary and cannot exist inside workerd. Nothing
    // fails at build time; the first query fails at runtime with "could not
    // locate the Query Engine for runtime debian-openssl-1.1.x".
    //
    // The `"./*": "./*"` fallback export maps this specifier straight to the
    // file with no conditions involved, so the wasm engine is chosen here
    // rather than by bundler configuration we do not control.
    //
    // `@prisma/client/wasm` is the tidier spelling and is wrong: its `import`
    // condition points at a `wasm.mjs` that Prisma does not generate.
    const [wasmClient, { PrismaD1 }] = await Promise.all([
      import("@prisma/client/wasm.js"),
      import("@prisma/adapter-d1"),
    ]);

    return new wasmClient.PrismaClient({
      adapter: new PrismaD1(d1),
    }) as PrismaClient;
  }

  // Local SQLite via DATABASE_URL — keeps `next dev`, the seed script and
  // Prisma Studio behaving exactly as they did before the migration.
  const { PrismaClient: NodePrismaClient } = await import("@prisma/client");
  return new NodePrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

/**
 * One client per warm isolate. The *promise* is cached rather than the client,
 * so two concurrent first-requests can't both start building one.
 *
 * Caching across requests assumes the D1 binding object is stable for the life
 * of an isolate, which is how Workers provides bindings — `env` is handed to
 * each request but the binding it carries is the same instance.
 */
export function getDb(): Promise<PrismaClient> {
  globalForPrisma.prisma ??= createClient();
  return globalForPrisma.prisma;
}
