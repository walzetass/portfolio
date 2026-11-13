import type { Metadata } from "next";
import { ArrowUpRight, Mail } from "lucide-react";
import {
  getPublicProfile,
  getPublicSocialLinks,
} from "@/features/public/queries";
import { getPublicLocale } from "@/lib/i18n/server";
import { publicDictionary } from "@/lib/i18n/dictionaries";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { ContactForm } from "@/components/public/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Send a message or connect via GitHub, LinkedIn, and other platforms.",
};

export default async function ContactPage() {
  const [locale, profile, socialLinks] = await Promise.all([
    getPublicLocale(),
    getPublicProfile(),
    getPublicSocialLinks(),
  ]);

  const t = publicDictionary[locale].contact;

  return (
    <div className="space-y-10">
      <Breadcrumbs
        items={[
          { label: locale === "id" ? "Beranda" : "Home", href: "/" },
          { label: t.title },
        ]}
      />

      <header className="space-y-2 border-b border-border pb-6">
        <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          {locale === "id" ? "HUBUNGI SAYA" : "GET IN TOUCH"}
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {t.title}
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">{t.subtitle}</p>
      </header>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm locale={locale} />
        </div>

        <aside className="space-y-6 lg:col-span-5">
          {profile?.email_public && profile.contact_email ? (
            <div className="rounded-lg border border-border bg-surface p-6">
              <h2 className="mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                Email
              </h2>
              <a
                href={`mailto:${profile.contact_email}`}
                className="inline-flex items-center gap-2 text-sm font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-accent"
              >
                <Mail className="h-4 w-4" />
                <span>{profile.contact_email}</span>
              </a>
            </div>
          ) : null}

          <div className="rounded-lg border border-border bg-surface p-6">
            <h2 className="mb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
              {locale === "id" ? "Tautan Sosial" : "Social Links"}
            </h2>
            {socialLinks.length > 0 ? (
              <ul className="space-y-2.5">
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
            ) : (
              <p className="text-sm text-muted-foreground">
                Use the contact form to send a direct message.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
