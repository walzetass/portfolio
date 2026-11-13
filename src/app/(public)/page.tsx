import Link from "next/link";
import { ArrowRight, ArrowUpRight, Gamepad2, Mail } from "lucide-react";
import {
  getFeaturedGames,
  getFeaturedProjects,
  getPublicProfile,
  getPublicSocialLinks,
  getPublishedExperiences,
  getPublishedSkills,
} from "@/features/public/queries";
import { getPublicLocale } from "@/lib/i18n/server";
import { publicDictionary } from "@/lib/i18n/dictionaries";
import { getLocalizedField } from "@/lib/utils";
import { SectionHeading } from "@/components/shared/section-heading";
import { ProjectCard } from "@/components/public/project-card";
import { TechnologyBadge } from "@/components/shared/technology-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ScrollReveal } from "@/components/shared/scroll-reveal";

export default async function HomePage() {
  const locale = await getPublicLocale();
  const t = publicDictionary[locale].home;

  const [profile, socialLinks, featuredProjects, featuredGames, skills, experiences] =
    await Promise.all([
      getPublicProfile(),
      getPublicSocialLinks(),
      getFeaturedProjects(4),
      getFeaturedGames(3),
      getPublishedSkills(),
      getPublishedExperiences(3),
    ]);

  const fullName = profile?.full_name ?? "M. Ihwal Maulana";
  const professionalTitle = profile
    ? getLocalizedField(profile, "professional_title", locale)
    : "Software Engineer & Interactive Systems Developer";
  const shortBio = profile
    ? getLocalizedField(profile, "short_bio", locale)
    : "";
  const availability = profile
    ? getLocalizedField(profile, "availability_status", locale)
    : "Available";
  const heroPortrait = profile?.avatar_url || "/images/ihwal-portrait.svg";

  return (
    <div className="space-y-24">
      {/* 1. Hero Section */}
      <section className="grid gap-10 pt-4 lg:grid-cols-12 lg:items-center">
        <ScrollReveal variant="slide-left" className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-muted-foreground">
            <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
            <span>{availability}</span>
            {profile?.location ? (
              <>
                <span className="text-border">/</span>
                <span>{profile.location}</span>
              </>
            ) : null}
          </div>

          <div className="space-y-3">
            <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {fullName}
            </h1>
            <p className="font-mono text-sm uppercase tracking-wider text-muted-foreground sm:text-base">
              {professionalTitle}
            </p>
          </div>

          {shortBio ? (
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {shortBio}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/projects"
              className="inline-flex h-11 items-center gap-2 rounded-md bg-accent px-5 font-mono text-xs font-semibold uppercase tracking-wider text-accent-foreground transition-transform duration-200 hover:-translate-y-0.5 hover:opacity-95"
            >
              <span>{t.viewProjects}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-11 items-center gap-2 rounded-md border border-border bg-surface px-5 font-mono text-xs font-medium uppercase tracking-wider text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/40"
            >
              <Mail className="h-4 w-4" />
              <span>{t.getInTouch}</span>
            </Link>
          </div>

          {socialLinks.length > 0 ? (
            <div className="flex flex-wrap items-center gap-4 pt-2">
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              ))}
            </div>
          ) : null}
        </ScrollReveal>

        <ScrollReveal variant="scale-in" delayMs={120} className="lg:col-span-5">
          <div className="group relative overflow-hidden rounded-lg border border-border bg-surface p-2 transition-colors duration-300 hover:border-foreground/40">
            <div className="overflow-hidden rounded">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroPortrait}
                alt={fullName}
                className="aspect-[4/5] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>
            <div className="mt-2 flex items-center justify-between px-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              <span>{fullName}</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                {profile?.location ?? "ID"}
              </span>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 2. Featured Projects */}
      <section className="space-y-8">
        <ScrollReveal>
          <SectionHeading
            index="01 / WORK"
            title={t.featuredProjects}
            actionHref="/projects"
            actionLabel={t.viewAll}
          />
        </ScrollReveal>
        {featuredProjects.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {featuredProjects.map((project, idx) => (
              <ScrollReveal key={project.id} delayMs={idx * 90}>
                <ProjectCard project={project} locale={locale} />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <ScrollReveal>
            <EmptyState
              title="No featured projects published yet."
              description="Projects published and marked as featured in the Admin CMS will appear here."
            />
          </ScrollReveal>
        )}
      </section>

      {/* 3. Featured Games Lab */}
      {featuredGames.length > 0 ? (
        <section className="space-y-8">
          <ScrollReveal>
            <SectionHeading
              index="02 / GAMES LAB"
              title={t.featuredGames}
              actionHref="/games"
              actionLabel={t.viewAll}
            />
          </ScrollReveal>
          <div className="grid gap-6 md:grid-cols-3">
            {featuredGames.map((game, idx) => (
              <ScrollReveal key={game.id} delayMs={idx * 90}>
                <Link
                  href={`/games/${game.slug}`}
                  className="group flex h-full flex-col justify-between rounded-lg border border-border bg-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:border-foreground/40"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <Gamepad2 className="h-3.5 w-3.5 text-foreground" />
                        {game.genre}
                      </span>
                      <span>{game.game_status.replace("_", " ")}</span>
                    </div>
                    <h3 className="text-lg font-semibold tracking-tight text-foreground group-hover:underline group-hover:decoration-accent group-hover:underline-offset-4">
                      {getLocalizedField(game, "title", locale)}
                    </h3>
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {getLocalizedField(game, "description", locale)}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-1 font-mono text-xs text-foreground">
                    <span>Open in Games Lab</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </section>
      ) : null}

      {/* 4. Skills Overview */}
      <section className="space-y-8">
        <ScrollReveal>
          <SectionHeading
            index="03 / CAPABILITIES"
            title={t.skillsOverview}
            actionHref="/skills"
            actionLabel={t.viewAll}
          />
        </ScrollReveal>
        {skills.length > 0 ? (
          <ScrollReveal delayMs={80}>
            <div className="flex flex-wrap gap-2">
              {skills.slice(0, 18).map((skill) => (
                <TechnologyBadge
                  key={skill.id}
                  name={skill.name}
                  className="px-3 py-1.5 text-xs transition-colors hover:border-foreground/40"
                />
              ))}
            </div>
          </ScrollReveal>
        ) : (
          <ScrollReveal>
            <EmptyState title="Skills will appear here once published." />
          </ScrollReveal>
        )}
      </section>

      {/* 5. Experience Highlight */}
      <section className="space-y-8">
        <ScrollReveal>
          <SectionHeading
            index="04 / EXPERIENCE"
            title={t.experienceHighlight}
            actionHref="/experience"
            actionLabel={t.viewAll}
          />
        </ScrollReveal>
        {experiences.length > 0 ? (
          <div className="divide-y divide-border rounded-lg border border-border bg-surface">
            {experiences.map((exp, idx) => (
              <ScrollReveal key={exp.id} delayMs={idx * 80}>
                <div className="flex flex-col gap-2 p-5 transition-colors hover:bg-background/50 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-foreground">
                      {getLocalizedField(exp, "position", locale)}
                    </h3>
                    <p className="text-sm text-muted-foreground">{exp.organization}</p>
                  </div>
                  <div className="font-mono text-xs text-muted-foreground">
                    {exp.start_date} — {exp.is_current ? "Present" : exp.end_date ?? ""}
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <ScrollReveal>
            <EmptyState title="Experience entries will appear here once published." />
          </ScrollReveal>
        )}
      </section>

      {/* 6. Contact CTA */}
      <ScrollReveal variant="scale-in">
        <section className="rounded-lg border border-border bg-surface p-8 transition-colors hover:border-foreground/30 sm:p-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl space-y-2">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                {t.contactCtaTitle}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {t.contactCtaDesc}
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-md bg-accent px-5 font-mono text-xs font-semibold uppercase tracking-wider text-accent-foreground transition-transform duration-200 hover:-translate-y-0.5 hover:opacity-95"
            >
              <span>{t.getInTouch}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
