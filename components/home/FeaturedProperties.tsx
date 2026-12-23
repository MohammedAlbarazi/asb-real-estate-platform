import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/content/dictionaries/ar";
import { hrefFor, interpolate, type Locale } from "@/lib/i18n";
import {
  imageUrl,
  referenceName,
  type PropertyImageRef,
} from "@/lib/properties";
import { ArrowForward } from "@/components/ui/Icon";
import { Section, SectionHeading } from "@/components/ui/Section";

type HomepageProperty = {
  slug: string;
  title: string | null;
  images: PropertyImageRef[];
};

export function FeaturedProperties({
  properties,
  locale,
  dict,
}: {
  properties: HomepageProperty[];
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <Section
      size="wide"
      tone="tint"
      className="overflow-hidden py-14 sm:py-20"
    >
      <SectionHeading
        title={dict.properties.featuredTitle}
        subtitle={dict.properties.featuredSubtitle}
        align="center"
      />

      <div className="mx-auto mt-8 grid max-w-4xl grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {properties.flatMap((property) =>
          property.images.map((image, index) => {
            const src = imageUrl(image, "card");
            if (!src) return null;

            const name = referenceName(property, dict);
            const href = hrefFor(locale, `/properties/${property.slug}`);

            return (
              <Link
                key={image.id}
                href={href}
                aria-label={name}
                className="group relative block aspect-[3/4] min-w-0 overflow-hidden rounded-xl border border-line bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-gold-500/40 hover:shadow-lift sm:rounded-card"
              >
                <Image
                  src={src}
                  alt={interpolate(dict.properties.featuredImageAlt, {
                    title: name,
                    number: index + 1,
                  })}
                  fill
                  sizes="(min-width: 768px) 220px, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </Link>
            );
          }),
        )}
      </div>

      <div className="mt-8 flex justify-center">
        <Link
          href={hrefFor(locale, "/properties")}
          aria-label={dict.properties.featuredViewAll}
          className="group inline-flex h-12 w-12 items-center justify-center rounded-full border border-navy-900/20 bg-white text-navy-900 shadow-soft transition-all hover:-translate-y-0.5 hover:border-gold-500 hover:bg-gold-100"
        >
          <ArrowForward className="h-5 w-5 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
        </Link>
      </div>
    </Section>
  );
}
