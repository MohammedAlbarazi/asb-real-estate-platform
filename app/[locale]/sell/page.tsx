import type { Metadata } from "next";
import { resolvePage, type LocaleParams } from "@/lib/page";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { SellerForm } from "@/components/forms/SellerForm";

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const { dict } = await resolvePage(params);
  return {
    title: dict.meta.sell.title,
    description: dict.meta.sell.description,
  };
}

export default async function SellPage({ params }: LocaleParams) {
  const { locale, dict } = await resolvePage(params);

  return (
    <>
      <PageHeader
        eyebrow={dict.sell.eyebrow}
        title={dict.sell.title}
        subtitle={dict.sell.subtitle}
      />
      <Section tone="tint">
        <SellerForm locale={locale} dict={dict} />
      </Section>
    </>
  );
}
