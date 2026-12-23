import Link from "next/link";
import { cn } from "@/lib/cn";
import { hrefFor, interpolate, type Locale } from "@/lib/i18n";
import type { Dictionary } from "@/content/dictionaries/ar";
import { Icon } from "@/components/ui/Icon";

/** Page 1 is the bare path — no ?page=1 duplicate of the same content. */
function pageHref(locale: Locale, page: number): string {
  const base = hrefFor(locale, "/properties");
  return page <= 1 ? base : `${base}?page=${page}`;
}

export function PropertyPagination({
  page,
  pages,
  locale,
  dict,
}: {
  page: number;
  pages: number;
  locale: Locale;
  dict: Dictionary;
}) {
  if (pages <= 1) return null;

  const link =
    "inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-5 text-sm font-semibold text-navy-900 transition-colors hover:border-navy-900/40 hover:bg-tint";
  const disabled = "pointer-events-none opacity-40";

  return (
    <nav
      className="mt-12 flex flex-wrap items-center justify-center gap-4"
      aria-label={dict.properties.title}
    >
      <Link
        href={pageHref(locale, page - 1)}
        className={cn(link, page <= 1 && disabled)}
        aria-disabled={page <= 1}
        rel="prev"
      >
        <Icon name="arrow" className="h-4 w-4 ltr:-scale-x-100" />
        {dict.properties.previous}
      </Link>

      <span className="text-sm text-muted" dir="ltr">
        {interpolate(dict.properties.pageOf, { page, total: pages })}
      </span>

      <Link
        href={pageHref(locale, page + 1)}
        className={cn(link, page >= pages && disabled)}
        aria-disabled={page >= pages}
        rel="next"
      >
        {dict.properties.next}
        <Icon name="arrow" className="h-4 w-4 rtl:-scale-x-100" />
      </Link>
    </nav>
  );
}
