import type { Metadata } from "next";
import { Briefcase, MapPin } from "lucide-react";
import { getPublishedExperiences } from "@/features/public/queries";
import { getPublicLocale } from "@/lib/i18n/server";
import { publicDictionary } from "@/lib/i18n/dictionaries";
import { getLocalizedField } from "@/lib/utils";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { EmptyState } from "@/components/shared/empty-state";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { ScrollReveal } from "@/components/shared/scroll-reveal";

export const metadata: Metadata = {
  title: "Experience",
  description: "Work experience, internships, leadership, and organizational roles.",
};

export default async function ExperiencePage() {
  const [locale, experiences] = await Promise.all([
    getPublicLocale(),
    getPublishedExperiences(),
  ]);

  const tCommon = publicDictionary[locale].common;

  return (
    <div className="space-y-10">
      <Breadcrumbs
        items={[
          { label: locale === "id" ? "Beranda" : "Home", href: "/" },
          { label: locale === "id" ? "Pengalaman" : "Experience" },
        ]}
      />

      <header className="space-y-2 border-b border-border pb-6">
        <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          {locale === "id" ? "PERJALANAN KARIER" : "EXPERIENCE TIMELINE"}
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {locale === "id" ? "Pengalaman" : "Experience"}
        </h1>
      </header>

      {experiences.length === 0 ? (
        <EmptyState title="No experience entries published yet." />
      ) : (
        <div className="space-y-6">
          {experiences.map((exp, idx) => {
            const position = getLocalizedField(exp, "position", locale);
            const description = getLocalizedField(exp, "description", locale);

            return (
              <ScrollReveal key={exp.id} delayMs={idx * 70}>
                <article
                  className="rounded-lg border border-border bg-surface p-6 transition-colors hover:border-foreground/30"
                >
                <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                      <Briefcase className="h-3.5 w-3.5" />
                      <span>{exp.experience_type}</span>
                      {exp.is_current ? (
                        <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-accent-foreground">
                          {tCommon.present}
                        </span>
                      ) : null}
                    </div>
                    <h2 className="text-xl font-semibold tracking-tight text-foreground">
                      {position}
                    </h2>
                    <p className="text-sm font-medium text-muted-foreground">
                      {exp.organization}
                    </p>
                  </div>

                  <div className="space-y-1 font-mono text-xs text-muted-foreground sm:text-right">
                    <p>
                      {exp.start_date} —{" "}
                      {exp.is_current ? tCommon.present : exp.end_date ?? ""}
                    </p>
                    {exp.location ? (
                      <p className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {exp.location}
                      </p>
                    ) : null}
                  </div>
                </div>

                {description ? (
                  <div className="pt-4">
                    <MarkdownRenderer content={description} />
                  </div>
                ) : null}
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
