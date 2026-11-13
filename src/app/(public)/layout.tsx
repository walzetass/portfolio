import { Navbar } from "@/components/public/navbar";
import { Footer } from "@/components/public/footer";
import { ScrollProgress } from "@/components/public/scroll-progress";
import {
  getPublicSiteSettings,
  getPublicSocialLinks,
} from "@/features/public/queries";
import { getPublicLocale } from "@/lib/i18n/server";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, socialLinks, locale] = await Promise.all([
    getPublicSiteSettings(),
    getPublicSocialLinks(),
    getPublicLocale(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <ScrollProgress />
      <Navbar settings={settings} locale={locale} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        {children}
      </main>
      <Footer settings={settings} socialLinks={socialLinks} />
    </div>
  );
}
