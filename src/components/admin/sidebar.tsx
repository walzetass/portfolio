"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  Briefcase,
  FolderKanban,
  Gamepad2,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  User,
  Wrench,
  X,
  ExternalLink,
} from "lucide-react";
import { adminDictionary } from "@/lib/i18n/dictionaries";
import { logoutAdminAction } from "@/features/admin/auth-actions";
import { ThemeSwitcher } from "@/components/shared/theme-switcher";
import { cn } from "@/lib/utils";

const t = adminDictionary.id.nav;

const NAV_ITEMS = [
  { href: "/admin", label: t.overview, icon: LayoutDashboard, exact: true },
  { href: "/admin/projects", label: t.projects, icon: FolderKanban },
  { href: "/admin/games", label: t.games, icon: Gamepad2 },
  { href: "/admin/skills", label: t.skills, icon: Wrench },
  { href: "/admin/experience", label: t.experience, icon: Briefcase },
  { href: "/admin/certificates", label: t.certificates, icon: Award },
  { href: "/admin/about", label: t.about, icon: User },
  { href: "/admin/media", label: t.media, icon: ImageIcon },
  { href: "/admin/messages", label: t.messages, icon: Mail },
  { href: "/admin/settings", label: t.settings, icon: Settings },
];

export function AdminSidebar({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <Link href="/admin" className="flex items-center gap-2 font-mono text-sm font-semibold">
            <span className="h-2.5 w-2.5 rounded-xs bg-accent" />
            <span>Admin CMS</span>
          </Link>
          <ThemeSwitcher />
        </div>

        <nav aria-label="Navigasi Admin" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-background font-medium text-foreground"
                    : "text-muted-foreground hover:bg-background/60 hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-border pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2 font-mono text-xs text-foreground transition-colors hover:border-foreground/40"
        >
          <span>Lihat Situs Publik</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <div className="px-1 font-mono text-[11px] text-muted-foreground truncate">
          {userEmail}
        </div>

        <form action={logoutAdminAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded-md border border-border px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-red-500/40 hover:text-red-600 dark:hover:text-red-400"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t.logout}</span>
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-3 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2 font-mono text-sm font-semibold">
          <span className="h-2.5 w-2.5 rounded-xs bg-accent" />
          <span>Admin CMS</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open ? (
        <div className="border-b border-border bg-surface lg:hidden">{navContent}</div>
      ) : null}

      <aside className="hidden w-64 shrink-0 border-r border-border bg-surface lg:block">
        {navContent}
      </aside>
    </>
  );
}
