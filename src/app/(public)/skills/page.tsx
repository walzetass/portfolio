import type { Metadata } from "next";
import { getPublishedSkills } from "@/features/public/queries";
import { getPublicLocale } from "@/lib/i18n/server";
import { getLocalizedField } from "@/lib/utils";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { EmptyState } from "@/components/shared/empty-state";
import type { Skill, SkillCategory } from "@/types/database";

export const metadata: Metadata = {
  title: "Skills",
  description: "Technical capabilities across languages, frontend, backend, databases, mobile, AI, and infrastructure.",
};

const CATEGORY_LABELS: Record<SkillCategory, { en: string; id: string }> = {
  programming_languages: { en: "Programming Languages", id: "Bahasa Pemrograman" },
  frontend_development: { en: "Frontend Development", id: "Pengembangan Frontend" },
  backend_development: { en: "Backend Development", id: "Pengembangan Backend" },
  database: { en: "Database", id: "Basis Data" },
  mobile_development: { en: "Mobile Development", id: "Pengembangan Mobile" },
  ai_automation: { en: "AI & Automation", id: "AI & Otomasi" },
  tools_infrastructure: { en: "Tools & Infrastructure", id: "Alat & Infrastruktur" },
};

export default async function SkillsPage() {
  const [locale, skills] = await Promise.all([
    getPublicLocale(),
    getPublishedSkills(),
  ]);

  const grouped = (Object.keys(CATEGORY_LABELS) as SkillCategory[]).reduce<
    Record<SkillCategory, Skill[]>
  >(
    (acc, cat) => {
      acc[cat] = skills.filter((s) => s.category === cat);
      return acc;
    },
    {
      programming_languages: [],
      frontend_development: [],
      backend_development: [],
      database: [],
      mobile_development: [],
      ai_automation: [],
      tools_infrastructure: [],
    }
  );

  return (
    <div className="space-y-10">
      <Breadcrumbs
        items={[
          { label: locale === "id" ? "Beranda" : "Home", href: "/" },
          { label: locale === "id" ? "Keahlian" : "Skills" },
        ]}
      />

      <header className="space-y-2 border-b border-border pb-6">
        <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          {locale === "id" ? "KEMAMPUAN TEKNIS" : "TECHNICAL CAPABILITIES"}
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {locale === "id" ? "Keahlian & Teknologi" : "Skills & Technologies"}
        </h1>
      </header>

      {skills.length === 0 ? (
        <EmptyState title="No skills published yet." />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {(Object.keys(CATEGORY_LABELS) as SkillCategory[]).map((category) => {
            const items = grouped[category];
            if (items.length === 0) return null;

            return (
              <section
                key={category}
                className="rounded-lg border border-border bg-surface p-6"
              >
                <h2 className="mb-4 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                  {CATEGORY_LABELS[category][locale]}
                </h2>
                <ul className="space-y-3">
                  {items.map((skill) => {
                    const desc = getLocalizedField(skill, "description", locale);
                    const prof = getLocalizedField(skill, "proficiency_label", locale);
                    return (
                      <li
                        key={skill.id}
                        className="flex flex-col gap-1 border-b border-border/60 pb-3 last:border-b-0 last:pb-0"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-foreground">
                            {skill.name}
                          </span>
                          {prof ? (
                            <span className="rounded border border-border bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                              {prof}
                            </span>
                          ) : null}
                        </div>
                        {desc ? (
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {desc}
                          </p>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
