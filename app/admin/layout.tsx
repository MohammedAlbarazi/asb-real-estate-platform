import type { Metadata } from "next";
import "../globals.css";
import { fontVariables } from "@/lib/fonts";

/**
 * Second root layout: /admin sits outside the [locale] tree, so it owns its own
 * <html>. The admin tool is Arabic-only.
 */
export const metadata: Metadata = {
  title: "لوحة التحكم",
  // Keeps the admin area out of search results entirely.
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${fontVariables} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-tint">{children}</body>
    </html>
  );
}
