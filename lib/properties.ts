import { getDb } from "@/lib/db";
import type { Dictionary } from "@/content/dictionaries/ar";
import type { PriceUnit } from "@/lib/options";

/**
 * Read side of the public properties listing.
 *
 * Two query helpers on purpose. `listPublished`/`getPublished` are the only
 * ones a public route may call and they always filter on `published`. When the
 * admin UI arrives it gets its own unfiltered helpers rather than a flag on
 * these — a boolean parameter is one mistaken `true` away from leaking drafts.
 */

export const PAGE_SIZE = 12;

// The URL helper lives in lib/property-images.ts so client components can use
// it without importing this module, which pulls in lib/db and Prisma.
export { imageUrl } from "@/lib/property-images";
export type { PropertyImageRef } from "@/lib/property-images";

export async function countPublished(): Promise<number> {
  const db = await getDb();
  return db.property.count({ where: { published: true } });
}

export async function listPublished(page: number) {
  const db = await getDb();
  return db.property.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
  });
}

export async function getPublished(slug: string) {
  const db = await getDb();
  return db.property.findFirst({
    where: { slug, published: true },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });
}

/** Every image from every published listing for the homepage gallery. */
export async function getHomepageProperties() {
  const db = await getDb();
  return db.property.findMany({
    where: {
      published: true,
      images: { some: {} },
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: {
      slug: true,
      title: true,
      images: { orderBy: { sortOrder: "asc" }, select: { id: true, source: true, storageKey: true } },
    },
  });
}

// ── Admin side ──────────────────────────────────────────────────────────────
// Separate helpers with no `published` filter. Kept apart from the public ones
// rather than adding an "includeHidden" flag, so no public route can reach
// hidden rows by passing the wrong argument.

export async function listAllForAdmin() {
  const db = await getDb();
  return db.property.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: {
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      _count: { select: { images: true } },
    },
  });
}

export async function getForAdmin(id: string) {
  const db = await getDb();
  return db.property.findUnique({
    where: { id },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });
}

export function totalPages(count: number): number {
  return Math.max(1, Math.ceil(count / PAGE_SIZE));
}

/**
 * `page` is user input. Anything non-numeric, negative, or past the last page
 * collapses to a valid page so `skip` can never be handed an arbitrary number.
 */
export function parsePage(raw: string | undefined, pages: number): number {
  const parsed = Number.parseInt(raw ?? "", 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.min(parsed, pages);
}

/** Fixed locale, matching lib/admin-records.ts — Intl here would desync SSR. */
function formatNumber(value: number): string {
  return value.toLocaleString("en-US");
}

/**
 * The property's own title, or null when none has been typed. Deliberately no
 * generated placeholder — an untitled listing shows no heading at all.
 */
export function displayTitle(property: { title: string | null }): string | null {
  return property.title?.trim() || null;
}

/**
 * A way to name the property in running prose — the WhatsApp message and image
 * alt text still need a noun when there is no title.
 */
export function referenceName(
  property: { title: string | null },
  dict: Dictionary,
): string {
  return displayTitle(property) ?? dict.properties.thisProperty;
}

/**
 * Null when no price has been entered. Callers render nothing in that case —
 * there is deliberately no "price on request" placeholder, so what appears on
 * the site is exactly what was typed in the admin page.
 */
export function displayPrice(
  property: { priceAmount: number | null; priceUnit: string | null },
  dict: Dictionary,
): string | null {
  if (property.priceAmount === null) return null;

  const amount = formatNumber(property.priceAmount);
  const unit: PriceUnit | null =
    property.priceUnit === "PER_SQM" || property.priceUnit === "TOTAL"
      ? property.priceUnit
      : null;

  return unit === "PER_SQM"
    ? `${amount} ${dict.properties.perSqm}`
    : `${amount} ${dict.properties.sar}`;
}

export function displayArea(
  areaSqm: number | null,
  dict: Dictionary,
): string | null {
  return areaSqm === null
    ? null
    : `${formatNumber(areaSqm)} ${dict.properties.sqm}`;
}
