import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "مجموعة عبد الله سليمان البلوي العقارية",
    short_name: "ASB العقارية",
    description: "خدمات عقارية متكاملة في جدة، المملكة العربية السعودية.",
    start_url: "/ar",
    display: "standalone",
    background_color: "#031c3c",
    theme_color: "#031c3c",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
