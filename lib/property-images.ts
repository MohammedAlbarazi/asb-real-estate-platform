/**
 * How a property image becomes a URL.
 *
 * Deliberately its own module rather than part of lib/properties.ts: the admin
 * gallery manager is a client component, and lib/properties imports lib/db.
 * Importing the helper from there dragged Prisma — and its WebAssembly query
 * engine — into the browser bundle, which fails the build outright. A pure
 * function with no imports cannot pull anything behind it.
 */

export type PropertyImageRef = {
  id: string;
  source: string;
  storageKey: string;
};

/**
 * STATIC images are committed under public/images/properties/ as
 * `<key>-card.webp` and `<key>-full.webp` — two files sized for their slots.
 *
 * R2 images are uploaded through the admin page and served by the row id, not
 * the object key. That is deliberate: the key names an object in a bucket that
 * also holds seller title deeds, so a route taking a key from the URL would be
 * an unauthenticated reader for all of them. Going through the row means only
 * objects a PropertyImage actually points at can ever be fetched.
 *
 * An upload is a single file, so both variants resolve to the same URL. The
 * card therefore downloads full-size bytes; `sizes` keeps the layout right and
 * the immutable cache header keeps the repeat cost at zero. A second rendition
 * would need an image pipeline that does not exist yet.
 *
 * An unknown source resolves to null so the card falls back to its placeholder
 * rather than rendering a broken image.
 */
export function imageUrl(
  image: PropertyImageRef | null | undefined,
  variant: "card" | "full",
): string | null {
  if (!image) return null;
  if (image.source === "STATIC") {
    return `/images/properties/${image.storageKey}-${variant}.webp`;
  }
  if (image.source === "R2") return `/api/property-images/${image.id}`;
  return null;
}
