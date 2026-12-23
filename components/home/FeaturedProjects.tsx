import type { Dictionary } from "@/content/dictionaries/ar";
import { hrefFor, type Locale } from "@/lib/i18n";
import { featuredProjects } from "@/content/projects";
import { Section, SectionHeading } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { ArrowForward } from "@/components/ui/Icon";
import { ProjectCard } from "@/components/projects/ProjectCard";

export function FeaturedProjects({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <Section size="wide">
      <SectionHeading
        eyebrow={dict.home.projects.eyebrow}
        title={dict.home.projects.title}
        subtitle={dict.home.projects.subtitle}
      />

      <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {featuredProjects.map((project, index) => (
          <Reveal as="li" key={project.id} delay={(index % 3) * 80}>
            <ProjectCard project={project} locale={locale} dict={dict} />
          </Reveal>
        ))}
      </ul>

      <Reveal className="mt-12 flex justify-center">
        <Button href={hrefFor(locale, "/projects")} variant="outline" size="lg">
          {dict.actions.viewAll}
          <ArrowForward className="h-5 w-5" />
        </Button>
      </Reveal>
    </Section>
  );
}
