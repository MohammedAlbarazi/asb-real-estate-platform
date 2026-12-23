import Image from "next/image";
import Link from "next/link";
import { hrefFor, type Locale } from "@/lib/i18n";
import type { Dictionary } from "@/content/dictionaries/ar";
import {
  displayArea,
  displayPrice,
  displayTitle,
  imageUrl,
  type PropertyImageRef,
} from "@/lib/properties";
import { Icon } from "@/components/ui/Icon";
import { ExpandableText } from "./ExpandableText";

export type PropertyCardData = {
  slug: string;
  sortOrder: number;
  title: string | null;
  location: string | null;
  description: string | null;
  areaSqm: number | null;
  priceAmount: number | null;
  priceUnit: string | null;
  images: PropertyImageRef[];
};

/**
 * Every card is the same height regardless of how much text a property has:
 * the image is a fixed ratio and each text block gets a reserved number of
 * lines. Longer copy is clamped rather than allowed to stretch the card, and
 * opens in place when clicked.
 */
export function PropertyCard({
  property,
  locale,
  dict,
}: {
  property: PropertyCardData;
  locale: Locale;
  dict: Dictionary;
}) {
  const title = displayTitle(property);
  const price = displayPrice(property, dict);
  const area = displayArea(property.areaSqm, dict);
  const src = imageUrl(property.images[0], "card");
  const href = hrefFor(locale, `/properties/${property.slug}`);

  // Property copy is Arabic whatever the page locale is — without its own
  // direction it mangles inside the LTR English layout.
  const arabic = { dir: "rtl", lang: "ar" } as const;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      {/* The poster is the card's single link, so it always has an accessible
          name even when no title has been typed yet. */}
      <Link
        href={href}
        aria-label={title ?? dict.properties.viewDetails}
        className="group relative block aspect-[3/4] w-full overflow-hidden bg-tint focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
      >
        {src ? (
          <Image
            src={src}
            alt=""
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-muted">
            <Icon name="file" className="h-10 w-10 opacity-40" />
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {/* Two lines are reserved whether or not a title exists, so an
            untitled listing still lines up with its neighbours. */}
        <h3
          className="line-clamp-2 min-h-[3rem] text-base font-bold leading-6 text-navy-900"
          {...(title ? arabic : {})}
        >
          {title}
        </h3>

        <p
          className="mt-1.5 line-clamp-1 min-h-[1.25rem] text-sm leading-5 text-sea-700"
          {...arabic}
        >
          {property.location ?? " "}
        </p>

        {property.description ? (
          <ExpandableText
            text={property.description}
            lines={2}
            label={dict.properties.viewDetails}
            className="mt-3 text-sm leading-5 text-muted hover:text-navy-900"
          />
        ) : null}

        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-4">
          <span className="text-sm font-bold text-navy-900" dir="ltr">
            {price ?? " "}
          </span>

          {area ? (
            <span className="text-xs text-muted" dir="ltr">
              {area}
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
