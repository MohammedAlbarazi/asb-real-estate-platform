"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import type { Locale } from "@/lib/i18n";
import type { Dictionary } from "@/content/dictionaries/ar";
import type { Project } from "@/content/projects";
import { PROJECT_CATEGORIES, type ProjectCategory } from "@/lib/options";
import { ProjectCard } from "./ProjectCard";

type Filter = ProjectCategory | "ALL";

export function ProjectsBrowser({
  projects,
  locale,
  dict,
}: {
  projects: Project[];
  locale: Locale;
  dict: Dictionary;
}) {
  const [filter, setFilter] = useState<Filter>("ALL");

  // Only offer chips for categories that actually have projects behind them.
  const available = useMemo(
    () =>
      PROJECT_CATEGORIES.filter((category) =>
        projects.some((project) => project.category === category),
      ),
    [projects],
  );

  const visible = useMemo(
    () =>
      filter === "ALL"
        ? projects
        : projects.filter((project) => project.category === filter),
    [projects, filter],
  );

  const chips: Array<{ value: Filter; label: string }> = [
    { value: "ALL", label: dict.projects.all },
    ...available.map((category) => ({
      value: category as Filter,
      label: dict.options.projectCategory[category],
    })),
  ];

  return (
    <div>
      <div
        role="group"
        aria-label={dict.projects.filterLabel}
        className="flex flex-wrap gap-2.5"
      >
        {chips.map((chip) => {
          const active = filter === chip.value;
          return (
            <button
              key={chip.value}
              type="button"
              onClick={() => setFilter(chip.value)}
              aria-pressed={active}
              className={cn(
                "h-10 rounded-full px-4 text-sm font-semibold transition-all duration-200",
                active
                  ? "bg-navy-900 text-white shadow-soft"
                  : "border border-line bg-white text-muted hover:border-navy-900/25 hover:text-navy-900",
              )}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {visible.length > 0 ? (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} locale={locale} dict={dict} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-16 rounded-card border border-dashed border-line py-16 text-center text-sm text-muted">
          {dict.projects.empty}
        </p>
      )}
    </div>
  );
}
