import type { Metadata } from "next";
import { resolvePage, type LocaleParams } from "@/lib/page";
import { projects } from "@/content/projects";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { ProjectsBrowser } from "@/components/projects/ProjectsBrowser";

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const { dict } = await resolvePage(params);
  return {
    title: dict.meta.projects.title,
    description: dict.meta.projects.description,
  };
}

export default async function ProjectsPage({ params }: LocaleParams) {
  const { locale, dict } = await resolvePage(params);

  return (
    <>
      <PageHeader
        eyebrow={dict.projects.eyebrow}
        title={dict.projects.title}
        subtitle={dict.projects.subtitle}
      />
      <Section size="wide">
        <ProjectsBrowser projects={projects} locale={locale} dict={dict} />
      </Section>
    </>
  );
}
