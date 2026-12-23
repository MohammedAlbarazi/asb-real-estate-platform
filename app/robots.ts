import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // The admin area is unlisted everywhere; keep it out of crawlers too.
      disallow: ["/admin", "/admin/", "/api/"],
    },
  };
}
