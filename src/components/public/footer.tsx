import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { GeneralSiteSettings, SocialLink } from "@/types/database";

interface FooterProps {
  settings: GeneralSiteSettings;
  socialLinks: SocialLink[];
}

export function Footer({ settings, socialLinks }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-1">
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            {settings.site_name}
          </p>
          <p className="text-sm text-muted-foreground">{settings.footer_text}</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {socialLinks.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <span>{item.label}</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          ))}
          <Link
            href="/contact"
            className="font-mono text-xs text-foreground underline decoration-accent decoration-2 underline-offset-4"
          >
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
}
