/**
 * Bridges the two binding types.
 *
 * `wrangler types` regenerates `Cloudflare.Env` from wrangler.jsonc, while
 * @opennextjs/cloudflare exposes bindings through its own global
 * `CloudflareEnv`. Extending one from the other means a binding added to
 * wrangler.jsonc becomes visible to `getCloudflareContext()` after a rerun of
 * `wrangler types`, with nothing to keep in sync by hand.
 */
declare global {
  // Declaration merging is required by @opennextjs/cloudflare.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface CloudflareEnv extends Cloudflare.Env {}
}

export {};
