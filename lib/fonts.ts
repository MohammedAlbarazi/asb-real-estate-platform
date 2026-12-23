import { IBM_Plex_Sans, IBM_Plex_Sans_Arabic } from "next/font/google";

/**
 * next/font downloads these at build time and serves them from our own origin —
 * no request ever goes to Google at runtime, so the site renders correctly
 * offline once it has been built or compiled at least once.
 */
export const arabicFont = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

export const latinFont = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-latin",
  display: "swap",
});

export const fontVariables = `${arabicFont.variable} ${latinFont.variable}`;
