import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hrefFor, interpolate, isLocale } from "@/lib/i18n";
import {
  displayArea,
  displayPrice,
  displayTitle,
  getPublished,
  imageUrl,
  referenceName,
} from "@/lib/properties";
import { site, siteOrigin, whatsappLink } from "@/content/site";
import { Section } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};

  const dict = getDictionary(locale);
  const property = await getPublished(slug);
  if (!property) return { title: dict.notFound.title };

  return {
    // No title yet means the section name, rather than an invented one.
    title: displayTitle(property) ?? dict.meta.properties.title,
    description: property.description ?? dict.meta.properties.description,
  };
}

export default async function PropertyDetailPage({ params }: Params) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const property = await getPublished(slug);
  if (!property) notFound();

  const title = displayTitle(property);
  const price = displayPrice(property, dict);
  const area = displayArea(property.areaSqm, dict);
  // Prose still needs a noun for the property when it has no title.
  const name = referenceName(property, dict);

  // Built from our own record, never from anything in the request.
  const canonical = `${siteOrigin()}${hrefFor(locale, `/properties/${property.slug}`)}`;
  const whatsapp = whatsappLink(
    interpolate(dict.properties.whatsappMessage, {
      title: name,
      url: canonical,
    }),
  );

  // Property copy is Arabic whatever the page locale is.
  const arabic = { dir: "rtl", lang: "ar" } as const;

  const facts = [
    property.location
      ? { label: dict.properties.locationLabel, value: property.location, arabic: true }
      : null,
    property.propertyType
      ? {
          label: dict.properties.typeLabel,
          value:
            dict.options.propertyType[
              property.propertyType as keyof typeof dict.options.propertyType
            ] ?? property.propertyType,
          arabic: false,
        }
      : null,
    property.city
      ? {
          label: dict.properties.cityLabel,
          value:
            dict.options.city[
              property.city as keyof typeof dict.options.city
            ] ?? property.city,
          arabic: false,
        }
      : null,
    area ? { label: dict.properties.areaLabel, value: area, arabic: false } : null,
  ].filter((fact): fact is NonNullable<typeof fact> => fact !== null);

  return (
    <Section size="wide">
      <Link
        href={hrefFor(locale, "/properties")}
        className="inline-flex items-center gap-2 text-sm font-semibold text-sea-700 hover:text-sea-600"
      >
        <Icon name="arrow" className="h-4 w-4 ltr:-scale-x-100" />
        {dict.properties.title}
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start">
        <div className="flex flex-col gap-4">
          {property.images.length > 0 ? (
            property.images.map((image, index) => {
              const src = imageUrl(image, "full");
              if (!src) return null;
              return (
                <div
                  key={image.id}
                  className="relative aspect-[3/4] w-full overflow-hidden rounded-card border border-line bg-tint"
                >
                  <Image
                    src={src}
                    alt={interpolate(dict.properties.imageAlt, { title: name })}
                    fill
                    sizes="(min-width: 1024px) 55vw, 100vw"
                    className="object-cover"
                    priority={index === 0}
                  />
                </div>
              );
            })
          ) : (
            <div className="flex aspect-[3/4] w-full items-center justify-center rounded-card border border-dashed border-line bg-tint text-muted">
              <Icon name="file" className="h-10 w-10 opacity-40" />
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-28">
          {title ? (
            <h1
              className="text-2xl font-bold text-navy-900 sm:text-3xl"
              {...arabic}
            >
              {title}
            </h1>
          ) : null}

          {price ? (
            <p className="mt-4 text-xl font-bold text-navy-900" dir="ltr">
              {price}
            </p>
          ) : null}

          {facts.length > 0 ? (
            <dl className="mt-8 grid gap-x-8 gap-y-4 border-t border-line pt-6 sm:grid-cols-2">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-xs font-semibold text-muted">
                    {fact.label}
                  </dt>
                  <dd
                    className="mt-1 text-sm font-medium text-navy-900"
                    {...(fact.arabic ? arabic : { dir: "ltr" as const })}
                  >
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}

          {property.description ? (
            <div
              className="mt-8 flex flex-col gap-4 border-t border-line pt-6 text-sm leading-relaxed text-muted"
              {...arabic}
            >
              {/* Plain text split on blank lines — deliberately not HTML. */}
              {property.description
                .split(/\n{2,}/)
                .map((paragraph) => paragraph.trim())
                .filter(Boolean)
                .map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
            </div>
          ) : null}

          <ButtonLink
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            variant="gold"
            size="lg"
            className="mt-8 w-full"
          >
            <Icon name="whatsapp" className="h-5 w-5" />
            {dict.properties.whatsappCta}
          </ButtonLink>

          <p className="mt-6 border-t border-line pt-4 text-xs text-muted">
            {dict.properties.falLabel}{" "}
            <span className="font-semibold text-navy-900" dir="ltr">
              {site.regulatory.falNumber}
            </span>
          </p>
        </div>
      </div>
    </Section>
  );
}
