import Image from "next/image";
import Link from "next/link";
import { adminDict } from "@/content/dictionaries/admin";
import { ar } from "@/content/dictionaries/ar";
import { displayArea, displayPrice, imageUrl, listAllForAdmin } from "@/lib/properties";
import { cn } from "@/lib/cn";
import {
  createProperty,
  deleteProperty,
  moveProperty,
  setPropertyHighlight,
  togglePublished,
} from "@/app/actions/properties";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Icon } from "@/components/ui/Icon";

export const dynamic = "force-dynamic";

const t = adminDict.properties;

const action =
  "inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-navy-900 transition-colors hover:border-navy-900/30 hover:bg-tint disabled:opacity-40";

const highlightSlots = [1, 2, 3, 4] as const;

export default async function AdminPropertiesPage() {
  const properties = await listAllForAdmin();
  const last = properties.length - 1;
  const highlightedBySlot = new Map(
    properties
      .filter((property) => property.highlightOrder !== null)
      .map((property) => [property.highlightOrder, property]),
  );

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">{t.title}</h1>
          <p className="mt-2 text-sm text-muted">{t.subtitle}</p>
        </div>

        <form action={createProperty}>
          <button
            type="submit"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            <Icon name="spark" className="h-4 w-4" />
            {t.add}
          </button>
        </form>
      </div>

      <p className="mt-2 text-xs text-muted">{t.addHint}</p>

      <section className="mt-8 rounded-card border border-gold-500/30 bg-gold-100/50 p-5 shadow-soft">
        <h2 className="font-bold text-navy-900">{t.highlightTitle}</h2>
        <p className="mt-1 text-xs text-muted">{t.highlightHint}</p>

        <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {highlightSlots.map((slot) => {
            const property = highlightedBySlot.get(slot);
            return (
              <li
                key={slot}
                className="flex min-w-0 items-center gap-3 rounded-xl border border-gold-500/20 bg-white px-3 py-2.5"
              >
                <span className="gold-gradient inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-navy-950">
                  {slot}
                </span>
                <span className="truncate text-xs font-semibold text-navy-900">
                  {property?.title?.trim() ||
                    (property ? t.noTitle : t.highlightEmpty)}
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      {properties.length === 0 ? (
        <p className="mt-8 rounded-card border border-dashed border-line bg-white py-20 text-center text-sm text-muted">
          {t.empty}
        </p>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {properties.map((property, index) => {
            const src = imageUrl(property.images[0], "card");
            const price = displayPrice(property, ar);
            const area = displayArea(property.areaSqm, ar);

            return (
              <li
                key={property.id}
                className="flex flex-wrap items-center gap-4 rounded-card border border-line bg-white p-4 shadow-soft"
              >
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-tint">
                  {src ? (
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-muted">
                      <Icon name="file" className="h-5 w-5 opacity-40" />
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-navy-900">
                    {property.title?.trim() || (
                      <span className="font-medium text-muted">
                        {t.noTitle}
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted">
                    {property.location ? <span>{property.location}</span> : null}
                    <span dir="ltr">{price ?? t.noPrice}</span>
                    {area ? <span dir="ltr">{area}</span> : null}
                  </p>
                </div>

                <span
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold",
                    property.published
                      ? "bg-green-50 text-green-700"
                      : "bg-tint text-muted",
                  )}
                >
                  {property.published ? t.published : t.hidden}
                </span>

                {property.highlightOrder !== null ? (
                  <span className="shrink-0 rounded-full bg-gold-100 px-2.5 py-1 text-xs font-semibold text-gold-600">
                    {t.highlightBadge} {property.highlightOrder}
                  </span>
                ) : null}

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <form
                    action={setPropertyHighlight}
                    className="inline-flex h-9 items-center overflow-hidden rounded-lg border border-gold-500/35 bg-white"
                  >
                    <input type="hidden" name="id" value={property.id} />
                    <span className="px-2.5 text-xs font-semibold text-gold-600">
                      {t.highlight}
                    </span>
                    {highlightSlots.map((slot) => (
                      <button
                        key={slot}
                        type="submit"
                        name="highlightOrder"
                        value={slot}
                        disabled={
                          !property.published || property._count.images === 0
                        }
                        aria-label={t.highlightSlot.replace(
                          "{number}",
                          String(slot),
                        )}
                        className={cn(
                          "h-full min-w-8 border-s border-gold-500/20 px-2 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-30",
                          property.highlightOrder === slot
                            ? "bg-gold-500 text-navy-950"
                            : "text-navy-900 hover:bg-gold-100",
                        )}
                      >
                        {slot}
                      </button>
                    ))}
                    {property.highlightOrder !== null ? (
                      <button
                        type="submit"
                        name="highlightOrder"
                        value=""
                        aria-label={t.highlightRemove}
                        className="h-full border-s border-gold-500/20 px-2.5 text-xs font-bold text-red-700 transition-colors hover:bg-red-50"
                      >
                        ×
                      </button>
                    ) : null}
                  </form>

                  <form action={moveProperty}>
                    <input type="hidden" name="id" value={property.id} />
                    <input type="hidden" name="direction" value="up" />
                    <button
                      type="submit"
                      className={action}
                      disabled={index === 0}
                      aria-label={t.moveUp}
                    >
                      <Icon name="arrow" className="h-4 w-4 -rotate-90" />
                    </button>
                  </form>

                  <form action={moveProperty}>
                    <input type="hidden" name="id" value={property.id} />
                    <input type="hidden" name="direction" value="down" />
                    <button
                      type="submit"
                      className={action}
                      disabled={index === last}
                      aria-label={t.moveDown}
                    >
                      <Icon name="arrow" className="h-4 w-4 rotate-90" />
                    </button>
                  </form>

                  <form action={togglePublished}>
                    <input type="hidden" name="id" value={property.id} />
                    <button type="submit" className={action}>
                      {property.published ? t.unpublish : t.publish}
                    </button>
                  </form>

                  <Link
                    href={`/admin/properties/${property.id}`}
                    className={cn(action, "border-navy-900/25")}
                  >
                    {t.edit}
                  </Link>

                  <form action={deleteProperty}>
                    <input type="hidden" name="id" value={property.id} />
                    <ConfirmButton
                      message={t.removeConfirm}
                      className={cn(
                        action,
                        "border-red-200 text-red-700 hover:border-red-400 hover:bg-red-50",
                      )}
                    >
                      {t.remove}
                    </ConfirmButton>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
