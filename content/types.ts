import type { Locale } from "@/lib/i18n";

/** A string that exists in both locales. */
export type LocalizedText = Record<Locale, string>;

export function pick(text: LocalizedText, locale: Locale): string {
  return text[locale];
}
