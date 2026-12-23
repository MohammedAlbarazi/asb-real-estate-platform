import type { Metadata } from "next";
import { resolvePage, type LocaleParams } from "@/lib/page";
import {
  countPublished,
  listPublished,
  parsePage,
  totalPages,
} from "@/lib/properties";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { PropertyPagination } from "@/components/properties/PropertyPagination";

/**
 * Rendered per request rather than cached: these rows become editable from the
 * admin page, and a cached listing that ignores an edit is the first bug you'd
 * hit. The query is twelve rows off an index, so it costs little.
 */
export const dynamic = "force-dynamic";

type Props = LocaleParams & { searchParams: Promise<{ page?: string }> };

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const { dict } = await resolvePage(params);
  return {
    title: dict.meta.properties.title,
    description: dict.meta.properties.description,
  };
}

export default async function PropertiesPage({ params, searchParams }: Props) {
  const { locale, dict } = await resolvePage(params);
  const { page: rawPage } = await searchParams;

  // Count first so the requested page can be clamped to something that exists
  // before it ever reaches `skip`.
  const count = await countPublished();
  const pages = totalPages(count);
  const page = parsePage(rawPage, pages);
  const properties = await listPublished(page);

  return (
    <>
      <PageHeader
        eyebrow={dict.properties.eyebrow}
        title={dict.properties.title}
        subtitle={dict.properties.subtitle}
      />

      <Section size="wide">
        {properties.length === 0 ? (
          <p className="rounded-card border border-dashed border-line py-20 text-center text-sm text-muted">
            {dict.properties.empty}
          </p>
        ) : (
          <>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {properties.map((property) => (
                <li key={property.id}>
                  <PropertyCard
                    property={property}
                    locale={locale}
                    dict={dict}
                  />
                </li>
              ))}
            </ul>

            <PropertyPagination
              page={page}
              pages={pages}
              locale={locale}
              dict={dict}
            />
          </>
        )}
      </Section>
    </>
  );
}
