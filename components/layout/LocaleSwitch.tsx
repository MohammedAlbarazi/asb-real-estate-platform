"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { switchLocalePath, type Locale } from "@/lib/i18n";

/**
 * Swaps only the locale segment of the current path, so a visitor reading
 * /ar/projects lands on /en/projects rather than being dropped on the homepage.
 */
export function LocaleSwitch({
  locale,
  className,
}: {
  locale: Locale;
  className?: string;
}) {
  const pathname = usePathname();
  const other: Locale = locale === "ar" ? "en" : "ar";

  return (
    <Link
      href={switchLocalePath(pathname, other)}
      hrefLang={other}
      lang={other}
      className={cn(
        "inline-flex h-9 items-center rounded-full border border-white/20 px-3.5",
        "text-xs font-semibold text-white/85 transition-colors",
        "hover:border-white/50 hover:text-white",
        className,
      )}
    >
      {other === "en" ? "English" : "العربية"}
    </Link>
  );
}
