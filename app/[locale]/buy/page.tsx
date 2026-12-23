import type { Metadata } from "next";
import { resolvePage, type LocaleParams } from "@/lib/page";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { BuyerForm } from "@/components/forms/BuyerForm";

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const { dict } = await resolvePage(params);
  return {
    title: dict.meta.buy.title,
    description: dict.meta.buy.description,
  };
}

export default async function BuyPage({ params }: LocaleParams) {
  const { locale, dict } = await resolvePage(params);

  return (
    <>
      <PageHeader
        eyebrow={dict.buy.eyebrow}
        title={dict.buy.title}
        subtitle={dict.buy.subtitle}
      />
      <Section tone="tint">
        <BuyerForm locale={locale} dict={dict} />
      </Section>
    </>
  );
}
