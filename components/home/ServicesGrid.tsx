import type { Service } from "@/content/services";
import type { Dictionary } from "@/content/dictionaries/ar";
import { hrefFor, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { Section, SectionHeading } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { ArrowForward, Icon } from "@/components/ui/Icon";

export function ServiceCard({
  service,
  locale,
  index = 0,
  detailed = false,
  coreBadge,
}: {
  service: Service;
  locale: Locale;
  index?: number;
  /** Show the company's full description instead of the short blurb. */
  detailed?: boolean;
  /** Label for the emphasised card's badge. */
  coreBadge?: string;
}) {
  const text = detailed ? service.detail : service.summary;

  // التسويق العقاري is the company's core strength, so it gets a wider card
  // with a gold frame and a badge — it should be the first thing read.
  if (service.emphasis) {
    return (
      <Reveal
        as="li"
        delay={index * 70}
        className="group h-full sm:col-span-2"
      >
        <div className="relative h-full overflow-hidden rounded-card border-2 border-gold-500/50 bg-gradient-to-br from-white via-white to-gold-100/60 p-7 shadow-lift transition-all duration-300 hover:border-gold-500 sm:p-9">
          {/* Gold edge, echoing the header rule. */}
          <span className="absolute inset-x-0 top-0 h-1 gold-gradient" />

          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-7">
            <span className="inline-flex h-15 w-15 shrink-0 items-center justify-center rounded-2xl gold-gradient text-navy-950 shadow-[0_10px_24px_-12px_rgba(201,162,39,0.9)]">
              <Icon name={service.icon} className="h-8 w-8" strokeWidth={1.7} />
            </span>

            <div>
              {coreBadge ? (
                <span className="inline-flex items-center rounded-full bg-navy-900 px-3 py-1 text-[11px] font-bold text-gold-300">
                  {coreBadge}
                </span>
              ) : null}

              <h3 className="mt-3 text-2xl font-bold text-navy-900">
                {service.title[locale]}
              </h3>

              <p
                className={cn(
                  "mt-3 leading-relaxed text-muted",
                  detailed ? "text-sm sm:text-base" : "text-base",
                )}
              >
                {text[locale]}
              </p>
            </div>
          </div>
        </div>
      </Reveal>
    );
  }

  return (
    <Reveal
      as="li"
      delay={index * 70}
      className="group h-full rounded-card border border-line bg-white p-7 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-gold-500/40 hover:shadow-lift"
    >
      <span className="inline-flex h-13 w-13 items-center justify-center rounded-xl bg-navy-900 text-gold-300 transition-colors duration-300 group-hover:bg-navy-800">
        <Icon name={service.icon} className="h-7 w-7" />
      </span>

      <h3 className="mt-6 text-lg font-bold text-navy-900">
        {service.title[locale]}
      </h3>

      <p className="mt-3 text-sm leading-relaxed text-muted">{text[locale]}</p>
    </Reveal>
  );
}

export function ServicesGrid({
  services,
  locale,
  dict,
  withCta = false,
}: {
  services: Service[];
  locale: Locale;
  dict: Dictionary;
  withCta?: boolean;
}) {
  return (
    <Section tone="tint" size="wide">
      <SectionHeading
        eyebrow={dict.home.services.eyebrow}
        title={dict.home.services.title}
        subtitle={dict.home.services.subtitle}
      />

      <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service, index) => (
          <ServiceCard
            key={service.id}
            service={service}
            locale={locale}
            index={index}
            coreBadge={dict.services.coreBadge}
          />
        ))}
      </ul>

      {withCta ? (
        <Reveal className="mt-12 flex justify-center">
          <Button href={hrefFor(locale, "/services")} variant="outline" size="lg">
            {dict.actions.viewServices}
            <ArrowForward className="h-5 w-5" />
          </Button>
        </Reveal>
      ) : null}
    </Section>
  );
}
