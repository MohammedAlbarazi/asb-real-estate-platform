import type { Metadata } from "next";
import { resolvePage, type LocaleParams } from "@/lib/page";
import { services } from "@/content/services";
import { hrefFor } from "@/lib/i18n";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ArrowForward, Icon } from "@/components/ui/Icon";
import { ServiceCard } from "@/components/home/ServicesGrid";
import { whatsappLink } from "@/content/site";

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const { dict } = await resolvePage(params);
  return {
    title: dict.meta.services.title,
    description: dict.meta.services.description,
  };
}

export default async function ServicesPage({ params }: LocaleParams) {
  const { locale, dict } = await resolvePage(params);

  return (
    <>
      <PageHeader
        eyebrow={dict.services.eyebrow}
        title={dict.services.title}
        subtitle={dict.services.subtitle}
      />

      <Section size="wide">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <ServiceCard
              key={service.id}
              service={service}
              locale={locale}
              index={index % 3}
              detailed
              coreBadge={dict.services.coreBadge}
            />
          ))}
        </ul>
      </Section>

      <Section tone="tint">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">
            {dict.services.ctaTitle}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted">
            {dict.services.ctaBody}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href={hrefFor(locale, "/contact")} variant="navy" size="lg">
              {dict.actions.contactUs}
              <ArrowForward className="h-5 w-5" />
            </Button>
            <ButtonLink
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              variant="outline"
              size="lg"
            >
              <Icon name="whatsapp" className="h-5 w-5" />
              {dict.actions.whatsapp}
            </ButtonLink>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
