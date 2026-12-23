import Image from "next/image";
import type { Dictionary } from "@/content/dictionaries/ar";
import type { Locale } from "@/lib/i18n";
import { partners } from "@/content/partners";
import { Section, SectionHeading } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Logo wall. Each card is deliberately bare — just the logo, centred, on white.
 * Until a logo file is supplied the card falls back to the company name set in
 * type, so the wall stays presentable rather than showing broken images.
 */
export function PartnerWall({
  locale,
  dict,
  tone = "tint",
}: {
  locale: Locale;
  dict: Dictionary;
  tone?: "tint" | "white";
}) {
  if (!partners.length) return null;
  return (
    <Section tone={tone} size="wide">
      <SectionHeading
        eyebrow={dict.home.partners.eyebrow}
        title={dict.home.partners.title}
        subtitle={dict.home.partners.subtitle}
        align="center"
      />

      {/* 6 divides evenly by 2 and 3, so no row is left ragged at any width. */}
      <ul className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {partners.map((partner, index) => (
          <Reveal
            as="li"
            key={partner.id}
            delay={(index % 6) * 60}
            className="group flex h-28 items-center justify-center rounded-xl border border-line bg-white px-4 transition-all duration-300 hover:border-navy-900/20 hover:shadow-soft"
          >
            {partner.logo ? (
              <Image
                src={partner.logo}
                alt={partner.name[locale]}
                width={partner.logoWidth ?? 200}
                height={partner.logoHeight ?? 80}
                sizes="(min-width: 1024px) 13vw, (min-width: 640px) 28vw, 42vw"
                className="max-h-16 w-auto max-w-full object-contain opacity-70 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0"
              />
            ) : (
              <span className="text-center text-sm font-bold leading-snug text-navy-900/55 transition-colors duration-300 group-hover:text-navy-900">
                {partner.name[locale]}
              </span>
            )}
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
