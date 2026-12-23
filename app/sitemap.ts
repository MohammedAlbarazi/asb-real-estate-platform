import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";
import { siteOrigin } from "@/content/site";
import { getDb } from "@/lib/db";

// "/projects" is deliberately absent: the page exists but is unlinked until
// real projects and photography replace the demo data.
const PATHS = ["", "/about", "/services", "/properties", "/buy", "/sell", "/contact"];

/**
 * Rendered per request, never at build time.
 *
 * `sitemap.ts` is a Route Handler that Next prerenders by default. Prerendering
 * runs during `next build`, where the only D1 binding available is the
 * top-level one — a throwaway local database that, in a CI container, is empty.
 * The build then fails on `no such table: main.Property`.
 *
 * Making it dynamic is also the correct behaviour on its own terms: the sitemap
 * should list the properties that are published *now*, not the ones that were
 * published when the Worker was last built.
 */
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteOrigin();

  // A sitemap that omits listings is a minor SEO loss; one that throws is a
  // 500 on a route search engines poll. Degrade rather than fail.
  let properties: Array<{ slug: string; updatedAt: Date }> = [];
  try {
    const db = await getDb();
    properties = await db.property.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true },
      orderBy: { sortOrder: "asc" },
    });
  } catch (error) {
    console.error("[sitemap] property lookup failed; serving static routes only", error);
  }

  const pages = locales.flatMap((locale) =>
    PATHS.map((path) => ({
      url: `${base}/${locale}${path}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : 0.7,
    })),
  );

  const listings = locales.flatMap((locale) =>
    properties.map((property) => ({
      url: `${base}/${locale}/properties/${property.slug}`,
      lastModified: property.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  );

  return [...pages, ...listings];
}
