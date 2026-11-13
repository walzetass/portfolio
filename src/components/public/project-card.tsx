import Link from "next/link";
import { ArrowUpRight, FolderGit2, Globe } from "lucide-react";
import { TechnologyBadge } from "@/components/shared/technology-badge";
import { getLocalizedField } from "@/lib/utils";
import type { Locale, ProjectWithRelations } from "@/types/database";

interface ProjectCardProps {
  project: ProjectWithRelations;
  locale: Locale;
}

export function ProjectCard({ project, locale }: ProjectCardProps) {
  const title = getLocalizedField(project, "title", locale);
  const shortDesc = getLocalizedField(project, "short_description", locale);

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-foreground/40">
      <Link href={`/projects/${project.slug}`} className="block overflow-hidden border-b border-border bg-background">
        {project.cover_url ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={project.cover_url}
            alt={title}
            loading="lazy"
            className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex aspect-[16/10] w-full items-center justify-center bg-background font-mono text-xs uppercase tracking-widest text-muted-foreground">
            {project.category}
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            <span>{project.category}</span>
            <span className="rounded border border-border px-1.5 py-0.5">
              {project.project_status.replace("_", " ")}
            </span>
          </div>

          <Link href={`/projects/${project.slug}`} className="block">
            <h3 className="text-lg font-semibold tracking-tight text-foreground group-hover:underline group-hover:decoration-accent group-hover:underline-offset-4">
              {title}
            </h3>
          </Link>

          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {shortDesc}
          </p>
        </div>

        <div className="mt-5 space-y-4">
          {project.technologies && project.technologies.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {project.technologies.slice(0, 4).map((tech) => (
                <TechnologyBadge key={tech.id} name={tech.name} />
              ))}
            </div>
          ) : null}

          <div className="flex items-center justify-between border-t border-border pt-3">
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1 font-mono text-xs font-medium text-foreground"
            >
              <span>Details</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <div className="flex items-center gap-3">
              {project.github_url ? (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${title} GitHub repository`}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  <FolderGit2 className="h-4 w-4" />
                </a>
              ) : null}
              {project.demo_url ? (
                <a
                  href={project.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${title} live demo`}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Globe className="h-4 w-4" />
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
