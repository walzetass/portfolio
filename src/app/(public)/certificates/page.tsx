import type { Metadata } from "next";
import { Award, ExternalLink, FileText, Search } from "lucide-react";
import { getPublishedCertificates } from "@/features/public/queries";
import { getPublicLocale } from "@/lib/i18n/server";
import { getLocalizedField } from "@/lib/utils";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { EmptyState } from "@/components/shared/empty-state";
import { ImageViewer } from "@/components/shared/image-viewer";

export const metadata: Metadata = {
  title: "Certificates",
  description: "Verified technical certifications, credentials, and training records.",
};

interface CertificatesPageProps {
  searchParams: Promise<{ search?: string }>;
}

export default async function CertificatesPage({
  searchParams,
}: CertificatesPageProps) {
  const params = await searchParams;
  const [locale, certificates] = await Promise.all([
    getPublicLocale(),
    getPublishedCertificates(params.search),
  ]);

  return (
    <div className="space-y-8">
      <Breadcrumbs
        items={[
          { label: locale === "id" ? "Beranda" : "Home", href: "/" },
          { label: locale === "id" ? "Sertifikat" : "Certificates" },
        ]}
      />

      <header className="space-y-2 border-b border-border pb-6">
        <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          {locale === "id" ? "KREDENSIAL" : "CREDENTIALS"}
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {locale === "id" ? "Sertifikat" : "Certificates"}
        </h1>
      </header>

      <form method="GET" className="max-w-md">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            name="search"
            defaultValue={params.search ?? ""}
            placeholder={
              locale === "id" ? "Cari sertifikat atau penerbit..." : "Search certificates or issuers..."
            }
            className="h-10 w-full rounded-md border border-border bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>
      </form>

      {certificates.length === 0 ? (
        <EmptyState title="No certificates published yet." />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {certificates.map((cert) => {
            const title = getLocalizedField(cert, "title", locale);
            const isPdf = cert.file_url?.toLowerCase().endsWith(".pdf");

            return (
              <article
                key={cert.id}
                className="flex flex-col justify-between rounded-lg border border-border bg-surface p-5"
              >
                <div className="space-y-4">
                  {cert.file_url && !isPdf ? (
                    <ImageViewer
                      src={cert.file_url}
                      alt={title}
                      className="aspect-[4/3]"
                    />
                  ) : null}

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      <Award className="h-3.5 w-3.5" />
                      <span>{cert.issuer}</span>
                    </div>
                    <h2 className="text-lg font-semibold tracking-tight text-foreground">
                      {title}
                    </h2>
                    <p className="font-mono text-xs text-muted-foreground">
                      Issued {cert.issue_date}
                    </p>
                    {cert.credential_id ? (
                      <p className="font-mono text-[11px] text-muted-foreground">
                        ID: {cert.credential_id}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border pt-3">
                  {cert.credential_url ? (
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs text-foreground underline decoration-border underline-offset-4 hover:decoration-accent"
                    >
                      <span>Verify</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : null}
                  {cert.file_url && isPdf ? (
                    <a
                      href={cert.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs text-foreground underline decoration-border underline-offset-4 hover:decoration-accent"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>PDF</span>
                    </a>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
