import { resolvePage, type LocaleParams } from "@/lib/page";
import { featuredServices } from "@/content/services";
import { Hero } from "@/components/home/Hero";
import { StatsStrip } from "@/components/home/StatsStrip";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { WhyUs } from "@/components/home/WhyUs";
import { PartnerWall } from "@/components/home/PartnerWall";
import { CtaBand } from "@/components/home/CtaBand";
import { FeaturedProperties } from "@/components/home/FeaturedProperties";
import { getHomepageProperties } from "@/lib/properties";

// Published property images are request-time data.
export const dynamic = "force-dynamic";

export default async function HomePage({ params }: LocaleParams) {
  const { locale, dict } = await resolvePage(params);
  const homepageProperties = await getHomepageProperties();

  return (
    <>
      <Hero locale={locale} dict={dict} />
      <StatsStrip locale={locale} />
      {homepageProperties.length > 0 ? (
        <FeaturedProperties
          properties={homepageProperties}
          locale={locale}
          dict={dict}
        />
      ) : null}
      <ServicesGrid
        services={featuredServices}
        locale={locale}
        dict={dict}
        withCta
      />
      {/* The projects grid is out until real projects and photography exist —
          the logo wall below carries the proof-of-work in the meantime.
          Restore <FeaturedProjects locale={locale} dict={dict} /> here. */}
      <WhyUs dict={dict} />
      <PartnerWall locale={locale} dict={dict} />
      <CtaBand locale={locale} dict={dict} />
    </>
  );
}
