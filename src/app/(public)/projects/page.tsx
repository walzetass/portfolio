import type { Metadata } from "next";
import { Suspense } from "react";
import {
  getAllTechnologies,
  getPublishedProjects,
} from "@/features/public/queries";
import { getPublicLocale } from "@/lib/i18n/server";
import { publicDictionary } from "@/lib/i18n/dictionaries";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { ProjectCard } from "@/components/public/project-card";
import { ProjectFilters } from "@/components/public/project-filters";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { ScrollReveal } from "@/components/shared/scroll-reveal";

export const metadata: Metadata = {
  title: "Projects",
  description: "Catalog of software engineering projects, developer tools, and web applications.",
};

interface ProjectsPageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    technology?: string;
    status?: string;
    page?: string;
  }>;
}

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const params = await searchParams;
  const page = Number(params.page) > 0 ? Number(params.page) : 1;

  const [locale, result, technologies] = await Promise.all([
    getPublicLocale(),
    getPublishedProjects({
      search: params.search,
      category: params.category,
      technology: params.technology,
      status: params.status,
      page,
      pageSize: 9,
    }),
    getAllTechnologies(),
  ]);

  const t = publicDictionary[locale].projects;
  const tCommon = publicDictionary[locale].common;
  const categories = Array.from(
    new Set(result.projects.map((p) => p.category).filter(Boolean))
  );

  return (
    <div className="space-y-8">
      <Breadcrumbs
        items={[
          { label: locale === "id" ? "Beranda" : "Home", href: "/" },
          { label: t.title },
        ]}
      />

      <header className="space-y-2 border-b border-border pb-6">
        <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          {locale === "id" ? "KATALOG PROYEK" : "PROJECT CATALOG"}
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {t.title}
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">{t.subtitle}</p>
      </header>

      <Suspense fallback={<div className="h-16 rounded-lg border border-border bg-surface" />}>
        <ProjectFilters
          technologies={technologies}
          categories={categories.length > 0 ? categories : ["web", "mobile", "ai", "tools"]}
          locale={locale}
        />
      </Suspense>

      {result.projects.length === 0 ? (
        <EmptyState title={t.empty} />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {result.projects.map((project, idx) => (
              <ScrollReveal key={project.id} delayMs={(idx % 3) * 80}>
                <ProjectCard project={project} locale={locale} />
              </ScrollReveal>
            ))}
          </div>

          <Pagination
            currentPage={result.page}
            totalPages={result.totalPages}
            basePath="/projects"
            searchParams={params}
            prevLabel={tCommon.previous}
            nextLabel={tCommon.next}
          />
        </>
      )}
    </div>
  );
}
