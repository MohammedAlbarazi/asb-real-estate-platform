"use server";

import { auditedProperty } from "@/lib/property-activity";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { adminDict } from "@/content/dictionaries/admin";
import {
  MAX_FILES,
  type StoredFile,
  deletePropertyImageObject,
  describePending,
  discardPendingUpload,
  isImageMimeType,
  promoteUpload,
} from "@/lib/storage";
import { fieldErrors, propertyEditSchema } from "@/lib/validation";
// A "use server" module may only export async functions — see lib/form-state.
import type { PropertyFormState } from "@/lib/form-state";

/**
 * Every action here checks the session for itself. A Server Action is a
 * public endpoint of its own, and since proxy.ts was removed there is nothing
 * in front of it.
 */
async function requireAdmin(): Promise<void> {
  const session = await requireSession();
  if (!session) redirect("/admin/login");
}

/** Both the admin list and the public pages have to reflect an edit. */
function revalidateProperties(): void {
  revalidatePath("/admin/properties", "layout");
  revalidatePath("/[locale]/properties", "layout");
  revalidatePath("/[locale]", "layout");
}

const messages = adminDict.properties.form;

/** Carries a message the admin should see, as opposed to a bug worth logging. */
class AttachRejected extends Error {}

function readImageId(formData: FormData): string {
  return String(formData.get("imageId") ?? "").trim();
}

function readId(formData: FormData): string {
  const id = String(formData.get("id") ?? "").trim();
  if (!id) redirect("/admin/properties");
  return id;
}

async function updatePropertyImpl(
  _previous: PropertyFormState,
  formData: FormData,
): Promise<PropertyFormState> {
  await requireAdmin();
  const id = readId(formData);

  const parsed = propertyEditSchema.safeParse({
    title: formData.get("title"),
    location: formData.get("location"),
    description: formData.get("description"),
    propertyType: formData.get("propertyType"),
    city: formData.get("city"),
    areaSqm: formData.get("areaSqm"),
    priceAmount: formData.get("priceAmount"),
    priceUnit: formData.get("priceUnit"),
  });

  if (!parsed.success) {
    return { status: "error", errors: fieldErrors(parsed.error) };
  }

  try {
    const db = await getDb();
    await db.property.update({ where: { id }, data: parsed.data });
  } catch (error) {
    console.error("[updateProperty]", error);
    return { status: "error", errors: {} };
  }

  revalidateProperties();
  return { status: "success", errors: {} };
}

async function togglePublishedImpl(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = readId(formData);

  const db = await getDb();
  const property = await db.property.findUnique({
    where: { id },
    select: { published: true },
  });
  if (!property) return;

  await db.property.update({
    where: { id },
    data: {
      published: !property.published,
      // A hidden listing must never remain promoted on the public homepage.
      ...(!property.published
        ? {}
        : { featured: false, highlightOrder: null }),
    },
  });

  revalidateProperties();
}

/** Assigns a listing to one of the four homepage highlight positions. */
async function setPropertyHighlightImpl(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = readId(formData);
  const rawOrder = String(formData.get("highlightOrder") ?? "").trim();
  const db = await getDb();

  if (!rawOrder) {
    await db.property.update({
      where: { id },
      data: { highlightOrder: null, featured: false },
    });
    revalidateProperties();
    return;
  }

  const order = Number.parseInt(rawOrder, 10);
  if (!Number.isInteger(order) || order < 1 || order > 4) return;

  const candidate = await db.property.findUnique({
    where: { id },
    select: {
      published: true,
      highlightOrder: true,
      _count: { select: { images: true } },
    },
  });
  if (!candidate?.published || candidate._count.images === 0) return;

  if (candidate.highlightOrder === order) return;

  const occupying = await db.property.findFirst({
    where: { highlightOrder: order, id: { not: id } },
    select: { id: true },
  });

  if (occupying) {
    await db.$transaction([
      db.property.update({
        where: { id: occupying.id },
        data: { highlightOrder: candidate.highlightOrder },
      }),
      db.property.update({
        where: { id },
        data: { highlightOrder: order, featured: false },
      }),
    ]);
  } else {
    await db.property.update({
      where: { id },
      data: { highlightOrder: order, featured: false },
    });
  }

  revalidateProperties();
}

async function deletePropertyImpl(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = readId(formData);

  const db = await getDb();

  // Read the keys before the rows go. PropertyImage cascades with the property,
  // and once those rows are gone nothing records which objects existed.
  const images = await db.propertyImage.findMany({
    where: { propertyId: id, source: "R2" },
    select: { storageKey: true },
  });

  // STATIC posters are committed assets and stay on disk — re-running the seed
  // recreates their rows, so the seed remains a one-time bootstrap.
  await db.property.delete({ where: { id } });

  // Rows first, bytes second, and only if the rows actually went. The other
  // order can delete the objects and then fail to delete the rows, leaving a
  // live listing full of broken images; this order can only leak bytes, which
  // is recoverable.
  await Promise.allSettled(
    images.map((image) => deletePropertyImageObject(image.storageKey)),
  );

  revalidateProperties();

}

/**
 * Swaps a property with its neighbour. Ordering is stored rather than derived,
 * so the public grid and the admin list always agree.
 */
async function movePropertyImpl(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = readId(formData);
  const direction = String(formData.get("direction") ?? "");
  if (direction !== "up" && direction !== "down") return;

  const db = await getDb();
  const ordered = await db.property.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true },
  });

  const index = ordered.findIndex((row) => row.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= ordered.length) return;

  [ordered[index], ordered[target]] = [ordered[target], ordered[index]];

  // Rewrite the whole sequence: cheap at this size, and it repairs any gaps or
  // duplicate positions left behind by earlier edits.
  await db.$transaction(
    ordered.map((row, position) =>
      db.property.update({
        where: { id: row.id },
        data: { sortOrder: position },
      }),
    ),
  );

  revalidateProperties();
}

/**
 * Creates an empty listing and opens it for editing.
 *
 * The slug is generated, never derived from input. It is the public URL
 * segment, so letting a title reach it would repeat the mistake the audit
 * called out elsewhere — and an Arabic title does not transliterate into a
 * useful one anyway. A random UUID also cannot collide with the seeded
 * `property-01`..`property-38` names.
 *
 * Created hidden. A new row has no title, no price and no photographs, and the
 * public grid renders exactly what the database holds — so going live stays a
 * separate, deliberate click once there is something worth showing.
 */
async function createPropertyImpl(): Promise<string> {
  await requireAdmin();

  const db = await getDb();

  const last = await db.property.findFirst({
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });

  const created = await db.property.create({
    data: {
      slug: `property-${crypto.randomUUID()}`,
      sortOrder: (last?.sortOrder ?? -1) + 1,
      published: false,
    },
    select: { id: true },
  });

  revalidateProperties();
  return created.id;
}

/**
 * Attaches staged uploads to a listing.
 *
 * Mirrors the seller form deliberately: the client's only input is an opaque
 * key, every attribute is read back from the staged object rather than from the
 * request, and the row is written before the bytes are promoted. That order is
 * what stops a failed insert from stranding objects nobody references.
 *
 * Rows are created one at a time rather than with createMany, so a failure part
 * way through knows exactly which rows to undo.
 */
async function addPropertyImagesImpl(
  _previous: PropertyFormState,
  formData: FormData,
): Promise<PropertyFormState> {
  await requireAdmin();
  const id = readId(formData);

  const keys = formData
    .getAll("images")
    .map((value) => String(value).trim())
    .filter(Boolean);

  if (keys.length === 0) return { status: "idle", errors: {} };

  const db = await getDb();
  const existing = await db.propertyImage.count({ where: { propertyId: id } });

  if (existing + keys.length > MAX_FILES) {
    return { status: "error", errors: {}, notice: messages.imagesTooMany };
  }

  const created: string[] = [];

  try {
    const staged: StoredFile[] = [];

    for (const key of keys) {
      const described = await describePending(key);
      // A key naming nothing staged — expired, already claimed, invented —
      // fails here rather than producing a row pointing at bytes that are gone.
      if (!described) throw new AttachRejected(messages.imagesMissing);
      if (!isImageMimeType(described.mimeType)) {
        throw new AttachRejected(messages.imagesNotImage);
      }
      staged.push(described);
    }

    for (const [index, file] of staged.entries()) {
      const row = await db.propertyImage.create({
        data: {
          propertyId: id,
          source: "R2",
          storageKey: file.storedName,
          sortOrder: existing + index,
        },
        select: { id: true },
      });
      created.push(row.id);
      await promoteUpload(file.storedName, "properties");
    }
  } catch (error) {
    // Undo the rows, then reclaim the bytes wherever they reached. Both deletes
    // are no-ops when the object is absent, so this covers a failure at any
    // point in the loop without needing to know where it stopped.
    if (created.length) {
      await db.propertyImage
        .deleteMany({ where: { id: { in: created } } })
        .catch((issue: unknown) => console.error("[addPropertyImages]", issue));
    }
    await Promise.allSettled([
      ...keys.map((key) => discardPendingUpload(key)),
      ...keys.map((key) => deletePropertyImageObject(key)),
    ]);

    if (error instanceof AttachRejected) {
      return { status: "error", errors: {}, notice: error.message };
    }
    console.error("[addPropertyImages]", error);
    return { status: "error", errors: {}, notice: messages.imagesFailed };
  }

  revalidateProperties();
  return { status: "success", errors: {} };
}

/** Removes one image from a listing, and its object with it. */
async function deletePropertyImageImpl(formData: FormData): Promise<void> {
  await requireAdmin();
  const imageId = readImageId(formData);
  if (!imageId) return;

  const db = await getDb();
  const image = await db.propertyImage.findUnique({
    where: { id: imageId },
    select: { propertyId: true, source: true, storageKey: true },
  });
  if (!image) return;

  await db.propertyImage.delete({ where: { id: imageId } });

  const remaining = await db.propertyImage.count({
    where: { propertyId: image.propertyId },
  });
  if (remaining === 0) {
    await db.property.update({
      where: { id: image.propertyId },
      data: { featured: false, highlightOrder: null },
    });
  }

  // Only R2 objects are ours to delete. A STATIC row points at a file committed
  // in git: dropping the row hides that poster, and the next seed run restores
  // it, which is the intended way to undo this.
  if (image.source === "R2") {
    await deletePropertyImageObject(image.storageKey).catch((error: unknown) =>
      console.error("[deletePropertyImage]", error),
    );
  }

  revalidateProperties();
}

/** Reorders within one listing. The first image is the one the grid shows. */
async function movePropertyImageImpl(formData: FormData): Promise<void> {
  await requireAdmin();
  const imageId = readImageId(formData);
  const direction = String(formData.get("direction") ?? "");
  if (!imageId || (direction !== "up" && direction !== "down")) return;

  const db = await getDb();
  const image = await db.propertyImage.findUnique({
    where: { id: imageId },
    select: { propertyId: true },
  });
  if (!image) return;

  const ordered = await db.propertyImage.findMany({
    where: { propertyId: image.propertyId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true },
  });

  const index = ordered.findIndex((row) => row.id === imageId);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= ordered.length) return;

  [ordered[index], ordered[target]] = [ordered[target], ordered[index]];

  // Rewrite the sequence rather than swapping two values: it repairs gaps and
  // duplicate positions left by earlier edits, exactly as moveProperty does.
  await db.$transaction(
    ordered.map((row, position) =>
      db.propertyImage.update({
        where: { id: row.id },
        data: { sortOrder: position },
      }),
    ),
  );

  revalidateProperties();
}

export async function updateProperty(previous: PropertyFormState, formData: FormData): Promise<PropertyFormState> {
  return auditedProperty("PROPERTY_UPDATE", formData, () => updatePropertyImpl(previous, formData));
}

export async function togglePublished(formData: FormData): Promise<void> {
  await auditedProperty("PROPERTY_PUBLISH", formData, () => togglePublishedImpl(formData));
}

export async function setPropertyHighlight(formData: FormData): Promise<void> {
  await auditedProperty("PROPERTY_HIGHLIGHT", formData, () => setPropertyHighlightImpl(formData));
}

export async function deleteProperty(formData: FormData): Promise<void> {
  await auditedProperty("PROPERTY_DELETE", formData, () => deletePropertyImpl(formData));
  redirect("/admin/properties");
}

export async function moveProperty(formData: FormData): Promise<void> {
  await auditedProperty("PROPERTY_MOVE", formData, () => movePropertyImpl(formData));
}

export async function createProperty(): Promise<void> {
  const id = await auditedProperty("PROPERTY_CREATE", null, createPropertyImpl);
  redirect(`/admin/properties/${id}`);
}

export async function addPropertyImages(previous: PropertyFormState, formData: FormData): Promise<PropertyFormState> {
  return auditedProperty("IMAGE_ADD", formData, () => addPropertyImagesImpl(previous, formData));
}

export async function deletePropertyImage(formData: FormData): Promise<void> {
  await auditedProperty("IMAGE_DELETE", formData, () => deletePropertyImageImpl(formData));
}

export async function movePropertyImage(formData: FormData): Promise<void> {
  await auditedProperty("IMAGE_MOVE", formData, () => movePropertyImageImpl(formData));
}
