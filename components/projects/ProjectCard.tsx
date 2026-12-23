import Image from "next/image";
import type { Project } from "@/content/projects";
import type { Dictionary } from "@/content/dictionaries/ar";
import type { Locale } from "@/lib/i18n";
import { Badge } from "@/components/ui/Badge";
import { ProjectPlaceholder } from "./ProjectPlaceholder";

/**
 * Cards are intentionally not links — the company asked for a showcase grid
 * with no detail pages, and no unit counts or figures in the copy.
 */
export function ProjectCard({
  project,
  locale,
  dict,
}: {
  project: Project;
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        {project.image ? (
          <Image
            src={project.image}
            alt={project.title[locale]}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <ProjectPlaceholder
            seed={project.id}
            category={project.category}
            className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]"
          />
        )}

        <div className="absolute start-4 top-4 flex gap-2">
          <Badge
            tone="onNavy"
            className="backdrop-blur-sm"
          >
            {dict.options.projectCategory[project.category]}
          </Badge>
        </div>

        <span className="absolute end-4 top-4 rounded-full bg-navy-950/45 px-2.5 py-1 text-xs font-semibold text-white/90 backdrop-blur-sm">
          {project.year}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg font-bold text-navy-900">
          {project.title[locale]}
        </h3>

        <p className="mt-1.5 text-sm font-medium text-sea-700">
          {project.district[locale]}
        </p>

        <p className="mt-4 flex-1 text-sm leading-relaxed text-muted">
          {project.blurb[locale]}
        </p>

        <p className="mt-5 border-t border-line pt-4 text-xs text-muted">
          {dict.projects.partnerPrefix}{" "}
          <span className="font-semibold text-navy-900">
            {project.partner[locale]}
          </span>
        </p>
      </div>
    </article>
  );
}
