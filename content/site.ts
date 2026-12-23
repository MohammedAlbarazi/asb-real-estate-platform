/** Local demonstration values. */
export const site = {
  /** Sits in public/. Supplied by the company: gold ASB mark on navy. */
  logo: "/logo.png",

  /** Primary line — this is also the WhatsApp number. */
  phone: {
    display: "0500000000",
    /** Digits only, no +, for tel: and wa.me links. */
    e164: "966500000000",
  },

  /** Second line, calls only. */
  phoneSecondary: {
    display: "0500000001",
    e164: "966500000001",
  },

  /** Deliberately the same as `phone` — the company's WhatsApp is the primary line. */
  whatsapp: {
    display: "0500000000",
    e164: "966500000000",
  },

  email: "info@example.com",

  /**
   * ⚠️ Only the city is written out — the company supplied a maps pin rather
   * than a street address. Replace with the full address when available.
   */
  address: {
    ar: "جدة، المملكة العربية السعودية",
    en: "Jeddah, Saudi Arabia",
  },

  /** Google Maps pin for the office. */
  mapUrl: "https://maps.google.com/?q=Jeddah",

  hours: {
    ar: "الأحد – الخميس: 10 صباحاً – 4 عصراً، و7 – 11 مساءً",
    en: "Sunday – Thursday: 10:00–16:00 and 19:00–23:00",
  },

  /** Set to a URL to show the link in the footer. */
  social: {
    twitter: null as string | null,
    instagram: null as string | null,
    linkedin: null as string | null,
    snapchat: null as string | null,
  },

  /**
   * Regulatory identifiers issued to the company, shown on public listings.
   * Company-level, so it lives here once rather than on every property.
   */
  regulatory: {
    /** REGA brokerage licence (رقم رخصة فال). */
    falNumber: "0000000000",
  },

  /** Derived from the company's stated "خبرة تزيد عن 30 عاماً". */
  foundedYear: 2000,
} as const;

export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

export function siteOrigin(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${site.whatsapp.e164}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
