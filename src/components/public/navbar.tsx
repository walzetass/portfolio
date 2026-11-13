"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { ThemeSwitcher } from "@/components/shared/theme-switcher";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { publicDictionary } from "@/lib/i18n/dictionaries";
import type { GeneralSiteSettings, Locale } from "@/types/database";
import { cn } from "@/lib/utils";

interface NavbarProps {
  settings: GeneralSiteSettings;
  locale: Locale;
}

export function Navbar({ settings, locale }: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const t = publicDictionary[locale].nav;

  const links = [
    { href: "/", label: t.home, visible: true },
    { href: "/about", label: t.about, visible: settings.nav_visibility.about },
    { href: "/skills", label: t.skills, visible: settings.nav_visibility.skills },
    { href: "/projects", label: t.projects, visible: settings.nav_visibility.projects },
    { href: "/games", label: t.games, visible: settings.nav_visibility.games },
    { href: "/experience", label: t.experience, visible: settings.nav_visibility.experience },
    { href: "/certificates", label: t.certificates, visible: settings.nav_visibility.certificates },
    { href: "/contact", label: t.contact, visible: settings.nav_visibility.contact },
  ].filter((item) => item.visible);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 font-mono text-sm font-semibold tracking-tight text-foreground"
        >
          <span className="inline-block h-2.5 w-2.5 rounded-xs bg-accent" />
          <span>{settings.site_name}</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm transition-colors",
                isActive(link.href)
                  ? "font-medium text-foreground underline decoration-accent decoration-2 underline-offset-8"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher locale={locale} />
          <ThemeSwitcher />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-foreground lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-border bg-surface px-4 py-4 lg:hidden"
        >
          <ul className="flex flex-col gap-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "block rounded-md px-3 py-2 text-sm transition-colors",
                    isActive(link.href)
                      ? "bg-background font-medium text-foreground"
                      : "text-muted-foreground hover:bg-background hover:text-foreground"
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
