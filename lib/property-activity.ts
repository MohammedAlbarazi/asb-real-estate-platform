import { redirect } from "next/navigation";
import { requireSession } from "./auth";
import { getDb } from "./db";
import { auditChange } from "./activity";

export async function auditedProperty<T>(action: string, formData: FormData | null, work: () => Promise<T>) {
  const actor = await requireSession();
  if (!actor) redirect("/admin/login");
  const db = await getDb();
  let id = String(formData?.get("id") ?? "");
  const imageId = String(formData?.get("imageId") ?? "");
  if (imageId) id = (await db.propertyImage.findUnique({ where: { id: imageId }, select: { propertyId: true } }))?.propertyId ?? "";
  const snapshot = async () => ({
    property: id ? await db.property.findUnique({ where: { id }, include: {
      images: { select: { id: true, source: true, sortOrder: true }, orderBy: { sortOrder: "asc" } },
    } }) : null,
    // Highlight swaps and list reordering can affect more than the target row.
    ordering: ["PROPERTY_MOVE", "PROPERTY_HIGHLIGHT"].includes(action)
      ? await db.property.findMany({ select: { id: true, sortOrder: true, highlightOrder: true }, orderBy: { id: "asc" } }) : undefined,
  });
  return auditChange(actor, action, id || undefined, await snapshot(), work, async (result) => {
    if (action === "PROPERTY_CREATE" && typeof result === "string") id = result;
    return snapshot();
  });
}
