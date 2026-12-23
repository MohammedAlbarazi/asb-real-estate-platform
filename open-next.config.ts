import { defineCloudflareConfig } from "@opennextjs/cloudflare";

/**
 * Minimal on purpose. No incremental cache, tag cache or revalidation queue is
 * configured yet: every database-backed route is `force-dynamic`, so there is
 * nothing to cache. Those overrides land with the ISR work (item M2b / the
 * cron-driven `revalidateTag`), not before.
 */
export default defineCloudflareConfig();
