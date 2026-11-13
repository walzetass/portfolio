import type { Metadata } from "next";
import { ArrowUpRight, MapPin } from "lucide-react";
import {
  getPublicProfile,
  getPublicSocialLinks,
} from "@/features/public/queries";
import { getPublicLocale } from "@/lib/i18n/server";
import { getLocalizedField } from "@/lib/utils";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = {
  title: "About",
  description: "Professional profile, engineering background, and focus areas.",
};

export default async function AboutPage() {
  const locale = await getPublicLocale();
  const [profile, socialLinks] = await Promise.all([
    getPublicProfile(),
    getPublicSocialLinks(),
  ]);

  if (!profile) {
    return <EmptyState title="Profile information is not configured yet." />;
  }

  const title = getLocalizedField(profile, "professional_title", locale);
  const biography = getLocalizedField(profile, "biography", locale);
  const education = getLocalizedField(profile, "education_summary", locale);
  const availability = getLocalizedField(profile, "availability_status", locale);

  return (
    <div className="space-y-10">
      <Breadcrumbs
        items={[
          { label: locale === "id" ? "Beranda" : "Home", href: "/" },
          { label: locale === "id" ? "Tentang" : "About" },
        ]}
      />

      <header className="grid gap-8 border-b border-border pb-10 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 lg:col-span-8">
          <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            {locale === "id" ? "PROFIL" : "PROFILE"}
          </span>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {profile.full_name}
          </h1>
          <p className="font-mono text-sm text-muted-foreground">{title}</p>

          <div className="flex flex-wrap items-center gap-4 pt-2 font-mono text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-foreground">
              <span className="h-2 w-2 rounded-full bg-accent" />
              {availability}
            </span>
            {profile.location ? (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {profile.location}
              </span>
            ) : null}
          </div>
        </div>

        {profile.avatar_url ? (
          <div className="lg:col-span-4">
            <div className="overflow-hidden rounded-lg border border-border bg-surface p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={profile.avatar_url}
                alt={profile.full_name}
                className="aspect-square w-full rounded object-cover"
              />
            </div>
          </div>
        ) : null}
      </header>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <MarkdownRenderer content={biography} />
        </div>

        <aside className="space-y-6 lg:col-span-4">
          {education ? (
            <div className="rounded-lg border border-border bg-surface p-5">
              <h2 className="mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                {locale === "id" ? "Pendidikan" : "Education"}
              </h2>
              <p className="text-sm leading-relaxed text-foreground">{education}</p>
            </div>
          ) : null}

          {socialLinks.length > 0 ? (
            <div className="rounded-lg border border-border bg-surface p-5">
              <h2 className="mb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                {locale === "id" ? "Tautan" : "Links"}
              </h2>
              <ul className="space-y-2">
                {socialLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm text-foreground underline decoration-border underline-offset-4 hover:decoration-accent"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
