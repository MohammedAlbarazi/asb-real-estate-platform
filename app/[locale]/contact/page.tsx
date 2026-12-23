import type { Metadata } from "next";
import Link from "next/link";
import { resolvePage, type LocaleParams } from "@/lib/page";
import { hrefFor } from "@/lib/i18n";
import { site, whatsappLink } from "@/content/site";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section, SectionHeading } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowForward, Icon, type IconName } from "@/components/ui/Icon";

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const { dict } = await resolvePage(params);
  return {
    title: dict.meta.contact.title,
    description: dict.meta.contact.description,
  };
}

export default async function ContactPage({ params }: LocaleParams) {
  const { locale, dict } = await resolvePage(params);

  const channels: Array<{
    icon: IconName;
    label: string;
    value: string;
    href?: string;
    ltr?: boolean;
  }> = [
    {
      icon: "phone",
      label: dict.contact.phoneLabel,
      value: site.phone.display,
      href: `tel:+${site.phone.e164}`,
      ltr: true,
    },
    {
      icon: "phone",
      label: dict.contact.phoneAltLabel,
      value: site.phoneSecondary.display,
      href: `tel:+${site.phoneSecondary.e164}`,
      ltr: true,
    },
    {
      icon: "whatsapp",
      label: dict.contact.whatsappLabel,
      value: site.whatsapp.display,
      href: whatsappLink(),
      ltr: true,
    },
    {
      icon: "mail",
      label: dict.contact.emailLabel,
      value: site.email,
      href: `mailto:${site.email}`,
      ltr: true,
    },
    {
      icon: "pin",
      label: dict.contact.addressLabel,
      value: site.address[locale],
      href: site.mapUrl,
    },
    {
      icon: "clock",
      label: dict.contact.hoursLabel,
      value: site.hours[locale],
    },
  ];

  const quickCards = [
    {
      href: "/buy",
      title: dict.contact.buyCard.title,
      body: dict.contact.buyCard.body,
      action: dict.actions.requestProperty,
      icon: "advisory" as IconName,
    },
    {
      href: "/sell",
      title: dict.contact.sellCard.title,
      body: dict.contact.sellCard.body,
      action: dict.actions.listProperty,
      icon: "megaphone" as IconName,
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow={dict.contact.eyebrow}
        title={dict.contact.title}
        subtitle={dict.contact.subtitle}
      />

      <Section size="wide">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {channels.map((channel, index) => {
            const inner = (
              <>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                  <Icon name={channel.icon} className="h-6 w-6" />
                </span>
                <div className="mt-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {channel.label}
                  </p>
                  <p
                    className="mt-1.5 font-semibold text-navy-900"
                    dir={channel.ltr ? "ltr" : undefined}
                  >
                    {channel.value}
                  </p>
                </div>
              </>
            );

            return (
              <Reveal
                as="li"
                key={channel.label}
                delay={(index % 3) * 70}
                className="h-full"
              >
                {channel.href ? (
                  <a
                    href={channel.href}
                    target={channel.href.startsWith("http") ? "_blank" : undefined}
                    rel={
                      channel.href.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="flex h-full flex-col rounded-card border border-line bg-white p-7 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-gold-500/40 hover:shadow-lift"
                  >
                    {inner}
                  </a>
                ) : (
                  <div className="flex h-full flex-col rounded-card border border-line bg-white p-7 shadow-soft">
                    {inner}
                  </div>
                )}
              </Reveal>
            );
          })}
        </ul>
      </Section>

      <Section tone="tint" size="wide">
        <SectionHeading title={dict.contact.quickTitle} align="center" />

        <ul className="mt-12 grid gap-6 sm:grid-cols-2">
          {quickCards.map((card, index) => (
            <Reveal as="li" key={card.href} delay={index * 90}>
              <Link
                href={hrefFor(locale, card.href)}
                className="group flex h-full flex-col rounded-card border border-line bg-white p-8 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-gold-500/40 hover:shadow-lift"
              >
                <span className="inline-flex h-13 w-13 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                  <Icon name={card.icon} className="h-7 w-7" />
                </span>
                <h3 className="mt-6 text-lg font-bold text-navy-900">
                  {card.title}
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">
                  {card.body}
                </p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-sea-700">
                  {card.action}
                  {/* margin, not translate: moves the right way in both directions */}
                  <ArrowForward className="h-4 w-4 transition-[margin] duration-200 group-hover:ms-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </Section>
    </>
  );
}
