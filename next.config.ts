import type { NextConfig } from "next";

/**
 * Applied to every response. A future CSP's `frame-ancestors` will supersede
 * X-Frame-Options, but the older header still covers clients that ignore CSP.
 */
const securityHeaders = [
  // HTTPS only, for a year. Browsers ignore HSTS over plain http, so this has
  // no effect on `next dev` at localhost.
  //
  // `includeSubDomains` is deliberately omitted until the production domain is
  // owned and its subdomains are known: it commits every subdomain to HTTPS,
  // and the browser remembers that commitment for the full max-age.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  // Don't advertise the framework in every response.
  poweredByHeader: false,

  /**
   * next/image emits plain <img> tags instead of routing through /_next/image.
   *
   * The optimiser earns its keep when sources are arbitrary and oversized. Here
   * the seeded posters are already WebP at exactly the two sizes their slots
   * use, so it had little left to do — and property images now come from
   * /api/property-images, which would put a second Worker invocation and a
   * second full read in front of every image the site serves.
   *
   * Layout props (`fill`, `sizes`) still work; only srcset generation is lost.
   */
  images: { unoptimized: true },

  async redirects() {
    return [
      // The site has no unprefixed routes; Arabic is the default landing.
      // Keep in sync with defaultLocale in lib/i18n.ts (not imported here —
      // next.config is loaded outside the tsconfig path aliases).
      { source: "/", destination: "/ar", permanent: false },
    ];
  },

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // Applies to redirects and any non-rendered response under /admin.
        // NOT to rendered pages: Next sets Cache-Control itself at render time
        // and overrides this, so the admin pages emit `no-cache,
        // must-revalidate` regardless. Verified against a live server.
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store, must-revalidate" },
        ],
      },
    ];
  },
};

export default nextConfig;
