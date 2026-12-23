import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { readPropertyImage } from "@/lib/storage";

/**
 * Public read path for property gallery images.
 *
 * The R2 bucket has public access disabled, so every image the site shows comes
 * through here. That makes this the only unauthenticated route in the app that
 * returns bytes out of a bucket which also stores seller title deeds, and the
 * whole design follows from that:
 *
 *   - It is addressed by PropertyImage row id, never by object key. A key in
 *     the URL would make this endpoint an open reader for `uploads/` too.
 *   - `readPropertyImage` is hardcoded to the `properties/` prefix, so even a
 *     wrong row cannot name a seller's file.
 *   - A row belonging to an unpublished property needs a session, so a draft
 *     listing's photographs are not reachable by guessing ids.
 *
 * Responses for published listings are cached hard. Every miss costs a Worker
 * invocation and an R2 read, and these are the heaviest things the site serves.
 * Keys are random and content is never rewritten in place — replacing an image
 * mints a new object and a new row — so `immutable` is honest here.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const db = await getDb();
  const image = await db.propertyImage.findUnique({
    where: { id },
    select: {
      source: true,
      storageKey: true,
      property: { select: { published: true } },
    },
  });

  // STATIC rows are served straight from public/ and must not resolve here.
  if (!image || image.source !== "R2") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const isPublic = image.property.published;
  if (!isPublic && !(await requireSession())) {
    // 404 rather than 401: whether a draft listing exists is itself private.
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let object: Awaited<ReturnType<typeof readPropertyImage>>;
  try {
    object = await readPropertyImage(image.storageKey);
  } catch (error) {
    console.error("[property-images] read failed", error);
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // A row pointing at bytes that aren't there is indistinguishable, to the
  // client, from a bad id — deliberately.
  if (!object) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const etag = object.httpEtag;

  // Revalidation costs a database lookup but no R2 read and no body.
  if (etag && request.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers: { ETag: etag } });
  }

  const headers = new Headers();
  headers.set(
    "Content-Type",
    object.httpMetadata?.contentType ?? "application/octet-stream",
  );
  headers.set("Content-Length", String(object.size));
  if (etag) headers.set("ETag", etag);

  // A draft's image must not sit in a shared cache where publishing state can
  // no longer gate it.
  headers.set(
    "Cache-Control",
    isPublic
      ? "public, max-age=31536000, immutable"
      : "private, no-store, must-revalidate",
  );

  // Sniffing is already pinned at upload time, but this is served to the open
  // internet from a bucket of user-supplied bytes.
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Content-Disposition", "inline");

  // Streamed from R2 straight to the client; bytes never accumulate here.
  return new Response(object.body, { status: 200, headers });
}
