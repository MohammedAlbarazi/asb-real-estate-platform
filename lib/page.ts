import { notFound } from "next/navigation";
import { getDictionary, isLocale, type Dictionary, type Locale } from "./i18n";

export type LocaleParams = { params: Promise<{ locale: string }> };

/** Resolves and validates the locale segment for a page or generateMetadata. */
export async function resolvePage(
  params: LocaleParams["params"],
): Promise<{ locale: Locale; dict: Dictionary }> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return { locale, dict: getDictionary(locale) };
}
