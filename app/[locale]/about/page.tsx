import type { Metadata } from "next";
import { resolvePage, type LocaleParams } from "@/lib/page";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section, SectionHeading } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { Icon, type IconName } from "@/components/ui/Icon";
import { StatsStrip } from "@/components/home/StatsStrip";
import { WhyUs } from "@/components/home/WhyUs";
import { PartnerWall } from "@/components/home/PartnerWall";
import { CtaBand } from "@/components/home/CtaBand";
import { Founders } from "@/components/about/Founders";

/** Positional — pairs with الاحترافية / التميّز / الإخلاص بالعمل. */
const valueIcons: IconName[] = ["scale", "spark", "handshake"];

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const { dict } = await resolvePage(params);
  return {
    title: dict.meta.about.title,
    description: dict.meta.about.description,
  };
}

export default async function AboutPage({ params }: LocaleParams) {
  const { locale, dict } = await resolvePage(params);
  const { about } = dict;

  return (
    <>
      <PageHeader eyebrow={about.eyebrow} title={about.title} />

      {/* Founders lead the page, ahead of any text. */}
      <Section size="wide" className="pb-0 sm:pb-0">
        <Founders locale={locale} />
      </Section>

      {/* من نحن */}
      <Section size="default">
        <Reveal>
          <p className="text-xl font-semibold leading-relaxed text-navy-900 sm:text-2xl">
            {about.lead}
          </p>
        </Reveal>

        <div className="mt-8 space-y-6">
          {about.body.map((paragraph, index) => (
            <Reveal key={index} delay={index * 70}>
              <p className="text-base leading-loose text-muted">{paragraph}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <StatsStrip locale={locale} />

      {/* رؤيتنا / رسالتنا */}
      <Section tone="tint" size="wide">
        <div className="grid gap-6 md:grid-cols-2">
          {[
            { title: about.visionTitle, body: about.vision, icon: "globe" },
            { title: about.missionTitle, body: about.mission, icon: "spark" },
          ].map((block, index) => (
            <Reveal
              key={block.title}
              delay={index * 90}
              className="rounded-card border border-line bg-white p-8 shadow-soft sm:p-10"
            >
              <span className="inline-flex h-13 w-13 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                <Icon name={block.icon as IconName} className="h-7 w-7" />
              </span>
              <h2 className="rule-gold mt-6 text-2xl font-bold text-navy-900">
                {block.title}
              </h2>
              <p className="mt-5 text-base leading-loose text-muted">
                {block.body}
              </p>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* أهدافنا */}
      <Section size="wide">
        <SectionHeading title={about.goalsTitle} />

        <ul className="mt-10 grid gap-x-10 gap-y-5 md:grid-cols-2">
          {about.goals.map((goal, index) => (
            <Reveal
              as="li"
              key={goal}
              delay={index * 60}
              className="flex items-start gap-4 border-b border-line pb-5"
            >
              <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold-100 text-gold-600">
                <Icon name="check" className="h-4 w-4" strokeWidth={2.4} />
              </span>
              <p className="text-base leading-relaxed text-navy-900">{goal}</p>
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* قيمنا */}
      <Section tone="tint" size="wide">
        <SectionHeading title={about.valuesTitle} align="center" />

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {about.values.map((value, index) => (
            <Reveal
              as="li"
              key={value.title}
              delay={index * 80}
              className="rounded-card border border-line bg-white p-7 shadow-soft"
            >
              <span className="inline-flex h-13 w-13 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                <Icon
                  name={valueIcons[index] ?? "spark"}
                  className="h-7 w-7"
                />
              </span>
              <h3 className="mt-6 text-lg font-bold text-navy-900">
                {value.title}
              </h3>
              <p className="mt-3 text-sm leading-loose text-muted">
                {value.body}
              </p>
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* لماذا نحن؟ */}
      <WhyUs dict={dict} />

      {/* فريقنا */}
      <Section size="narrow">
        <SectionHeading title={about.teamTitle} align="center" />
        <Reveal delay={80}>
          <p className="mt-8 text-center text-base leading-loose text-muted">
            {about.team}
          </p>
        </Reveal>
      </Section>

      <PartnerWall locale={locale} dict={dict} tone="tint" />
      <CtaBand locale={locale} dict={dict} />
    </>
  );
}
