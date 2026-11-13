import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Calendar, FolderGit2, Globe } from "lucide-react";
import { getPublishedProjectBySlug } from "@/features/public/queries";
import { getPublicLocale } from "@/lib/i18n/server";
import { publicDictionary } from "@/lib/i18n/dictionaries";
import { getLocalizedField } from "@/lib/utils";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { TechnologyBadge } from "@/components/shared/technology-badge";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { ImageViewer } from "@/components/shared/image-viewer";

interface ProjectDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };

  return {
    title: project.seo_title || project.title,
    description: project.seo_description || project.short_description,
    openGraph: {
      title: project.seo_title || project.title,
      description: project.seo_description || project.short_description,
      images: project.cover_url ? [project.cover_url] : undefined,
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailProps) {
  const { slug } = await params;
  const [locale, project] = await Promise.all([
    getPublicLocale(),
    getPublishedProjectBySlug(slug),
  ]);

  if (!project) {
    notFound();
  }

  const t = publicDictionary[locale].projects;
  const title = getLocalizedField(project, "title", locale);
  const shortDesc = getLocalizedField(project, "short_description", locale);
  const description = getLocalizedField(project, "description", locale);

  return (
    <article className="space-y-10">
      <Breadcrumbs
        items={[
          { label: locale === "id" ? "Beranda" : "Home", href: "/" },
          { label: t.title, href: "/projects" },
          { label: title },
        ]}
      />

      <header className="space-y-4 border-b border-border pb-8">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
          <span>{project.category}</span>
          <span>/</span>
          <span>{project.project_status.replace("_", " ")}</span>
          {project.start_date ? (
            <>
              <span>/</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {project.start_date}
                {project.completion_date ? ` — ${project.completion_date}` : ""}
              </span>
            </>
          ) : null}
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
          {shortDesc}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {project.demo_url ? (
            <a
              href={project.demo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 font-mono text-xs font-semibold uppercase tracking-wider text-accent-foreground transition-opacity hover:opacity-90"
            >
              <Globe className="h-4 w-4" />
              <span>{t.liveDemo}</span>
            </a>
          ) : null}
          {project.github_url ? (
            <a
              href={project.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-surface px-4 font-mono text-xs font-medium uppercase tracking-wider text-foreground transition-colors hover:border-foreground/40"
            >
              <FolderGit2 className="h-4 w-4" />
              <span>{t.sourceCode}</span>
            </a>
          ) : null}
        </div>
      </header>

      {project.cover_url ? (
        <ImageViewer src={project.cover_url} alt={title} className="max-h-[520px]" />
      ) : null}

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <MarkdownRenderer content={description} />
        </div>

        <aside className="space-y-6 lg:col-span-4">
          {project.technologies && project.technologies.length > 0 ? (
            <div className="rounded-lg border border-border bg-surface p-5">
              <h2 className="mb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                {t.technologies}
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {project.technologies.map((tech) => (
                  <TechnologyBadge key={tech.id} name={tech.name} />
                ))}
              </div>
            </div>
          ) : null}
        </aside>
      </div>

      {project.project_images && project.project_images.length > 0 ? (
        <section className="space-y-4 border-t border-border pt-8">
          <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Gallery
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {project.project_images.map((img) => (
              <ImageViewer
                key={img.id}
                src={img.image_url}
                alt={img.alt_text || title}
                className="aspect-video"
              />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
