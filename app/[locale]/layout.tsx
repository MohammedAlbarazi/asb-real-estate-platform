import type { Metadata } from "next";
import { redirect } from "next/navigation";
import "../globals.css";
import {
  defaultLocale,
  getDictionary,
  getDirection,
  isLocale,
  locales,
  type Locale,
} from "@/lib/i18n";
import { fontVariables } from "@/lib/fonts";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";

type LocaleParams = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);

  return {
    applicationName: dict.brand.name,
    title: {
      default: dict.meta.home.title,
      template: `%s | ${dict.brand.short}`,
    },
    description: dict.meta.home.description,
    manifest: "/manifest.webmanifest",
    icons: {
      icon: [
        { url: "/icon.png", type: "image/png", sizes: "512x512" },
        { url: "/favicon.ico", sizes: "any" },
      ],
      apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
    },
    openGraph: {
      title: dict.meta.home.title,
      description: dict.meta.home.description,
      siteName: dict.brand.name,
      locale: locale === "ar" ? "ar_SA" : "en_US",
      type: "website",
    },
  };
}

/**
 * This is a root layout: there is no app/layout.tsx, so the locale segment sits
 * above it and `dir`/`lang` can be set on <html> itself — which is what RTL
 * needs. /admin has its own root layout for the same reason.
 */
export default async function LocaleLayout({
  children,
  params,
}: LocaleParams & { children: React.ReactNode }) {
  const { locale: raw } = await params;
  // A root layout has no not-found boundary above it, so an unknown first
  // segment redirects to the default locale rather than throwing.
  if (!isLocale(raw)) redirect(`/${defaultLocale}`);

  const locale: Locale = raw;
  const dict = getDictionary(locale);

  return (
    <html
      lang={locale}
      dir={getDirection(locale)}
      className={`${fontVariables} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-white">
        <Header
          locale={locale}
          brand={dict.brand}
          nav={dict.nav}
          actions={dict.actions}
        />
        <main className="flex-1">{children}</main>
        <Footer locale={locale} dict={dict} />
        <WhatsAppFab locale={locale} label={dict.actions.whatsapp} />
      </body>
    </html>
  );
}
