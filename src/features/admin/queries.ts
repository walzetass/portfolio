import { requireAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  Certificate,
  ContactMessage,
  Experience,
  GameWithRelations,
  GeneralSiteSettings,
  MediaAsset,
  Profile,
  ProjectWithRelations,
  Skill,
  SocialLink,
  Technology,
} from "@/types/database";

export async function getAdminOverviewStats() {
  await requireAdmin();
  const db = createAdminClient();

  const [
    projectsRes,
    gamesRes,
    skillsRes,
    certsRes,
    messagesRes,
    recentProjectsRes,
    recentMessagesRes,
  ] = await Promise.all([
    db.from("projects").select("id, publication_status"),
    db.from("games").select("id, publication_status"),
    db.from("skills").select("id", { count: "exact", head: true }),
    db.from("certificates").select("id", { count: "exact", head: true }),
    db.from("contact_messages").select("id", { count: "exact", head: true }).eq("is_read", false),
    db
      .from("projects")
      .select("id, title, slug, publication_status, updated_at")
      .order("updated_at", { ascending: false })
      .limit(5),
    db
      .from("contact_messages")
      .select("id, name, subject, is_read, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const projects = projectsRes.data ?? [];
  const games = gamesRes.data ?? [];

  return {
    totalProjects: projects.length,
    publishedProjects: projects.filter((p) => p.publication_status === "published").length,
    draftProjects: projects.filter((p) => p.publication_status === "draft").length,
    totalGames: games.length,
    publishedGames: games.filter((g) => g.publication_status === "published").length,
    totalSkills: skillsRes.count ?? 0,
    totalCertificates: certsRes.count ?? 0,
    unreadMessages: messagesRes.count ?? 0,
    recentProjects: recentProjectsRes.data ?? [],
    recentMessages: recentMessagesRes.data ?? [],
  };
}

export async function getAdminProjects(): Promise<ProjectWithRelations[]> {
  await requireAdmin();
  const db = createAdminClient();
  const { data } = await db
    .from("projects")
    .select(
      `
      *,
      project_images (*),
      project_technologies (
        technology:technologies (*)
      )
    `
    )
    .order("sort_order", { ascending: true })
    .order("updated_at", { ascending: false });

  return (data ?? []).map((row) => {
    const r = row as ProjectWithRelations & {
      project_technologies?: Array<{ technology: Technology | null }>;
    };
    return {
      ...r,
      technologies: (r.project_technologies ?? [])
        .map((pt) => pt.technology)
        .filter((t): t is Technology => Boolean(t)),
    };
  });
}

export async function getAdminProjectById(id: string): Promise<ProjectWithRelations | null> {
  await requireAdmin();
  const db = createAdminClient();
  const { data } = await db
    .from("projects")
    .select(
      `
      *,
      project_images (*),
      project_technologies (
        technology:technologies (*)
      )
    `
    )
    .eq("id", id)
    .maybeSingle();

  if (!data) return null;
  const r = data as ProjectWithRelations & {
    project_technologies?: Array<{ technology: Technology | null }>;
  };
  return {
    ...r,
    technologies: (r.project_technologies ?? [])
      .map((pt) => pt.technology)
      .filter((t): t is Technology => Boolean(t)),
  };
}

export async function getAdminGames(): Promise<GameWithRelations[]> {
  await requireAdmin();
  const db = createAdminClient();
  const { data } = await db
    .from("games")
    .select(
      `
      *,
      game_images (*),
      game_technologies (
        technology:technologies (*)
      )
    `
    )
    .order("sort_order", { ascending: true })
    .order("updated_at", { ascending: false });

  return (data ?? []).map((row) => {
    const r = row as GameWithRelations & {
      game_technologies?: Array<{ technology: Technology | null }>;
    };
    return {
      ...r,
      technologies: (r.game_technologies ?? [])
        .map((gt) => gt.technology)
        .filter((t): t is Technology => Boolean(t)),
    };
  });
}

export async function getAdminGameById(id: string): Promise<GameWithRelations | null> {
  await requireAdmin();
  const db = createAdminClient();
  const { data } = await db
    .from("games")
    .select(
      `
      *,
      game_images (*),
      game_technologies (
        technology:technologies (*)
      )
    `
    )
    .eq("id", id)
    .maybeSingle();

  if (!data) return null;
  const r = data as GameWithRelations & {
    game_technologies?: Array<{ technology: Technology | null }>;
  };
  return {
    ...r,
    technologies: (r.game_technologies ?? [])
      .map((gt) => gt.technology)
      .filter((t): t is Technology => Boolean(t)),
  };
}

export async function getAdminTechnologies(): Promise<Technology[]> {
  await requireAdmin();
  const db = createAdminClient();
  const { data } = await db.from("technologies").select("*").order("name");
  return (data as Technology[] | null) ?? [];
}

export async function getAdminSkills(): Promise<Skill[]> {
  await requireAdmin();
  const db = createAdminClient();
  const { data } = await db
    .from("skills")
    .select("*")
    .order("category")
    .order("sort_order", { ascending: true });
  return (data as Skill[] | null) ?? [];
}

export async function getAdminExperiences(): Promise<Experience[]> {
  await requireAdmin();
  const db = createAdminClient();
  const { data } = await db
    .from("experiences")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("start_date", { ascending: false });
  return (data as Experience[] | null) ?? [];
}

export async function getAdminCertificates(): Promise<Certificate[]> {
  await requireAdmin();
  const db = createAdminClient();
  const { data } = await db
    .from("certificates")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("issue_date", { ascending: false });
  return (data as Certificate[] | null) ?? [];
}

export async function getAdminProfileAndSocials(): Promise<{
  profile: Profile | null;
  socialLinks: SocialLink[];
}> {
  await requireAdmin();
  const db = createAdminClient();
  const [{ data: profile }, { data: socials }] = await Promise.all([
    db.from("profiles").select("*").limit(1).maybeSingle(),
    db.from("social_links").select("*").order("sort_order", { ascending: true }),
  ]);

  return {
    profile: (profile as Profile | null) ?? null,
    socialLinks: (socials as SocialLink[] | null) ?? [],
  };
}

export async function getAdminMediaAssets(search?: string): Promise<MediaAsset[]> {
  await requireAdmin();
  const db = createAdminClient();
  let query = db.from("media_assets").select("*");
  if (search && search.trim()) {
    query = query.ilike("filename", `%${search.trim()}%`);
  }
  const { data } = await query.order("uploaded_at", { ascending: false });
  return (data as MediaAsset[] | null) ?? [];
}

export async function getAdminMessages(search?: string): Promise<ContactMessage[]> {
  await requireAdmin();
  const db = createAdminClient();
  let query = db.from("contact_messages").select("*");
  if (search && search.trim()) {
    const q = search.trim();
    query = query.or(`name.ilike.%${q}%,email.ilike.%${q}%,subject.ilike.%${q}%`);
  }
  const { data } = await query.order("created_at", { ascending: false });
  return (data as ContactMessage[] | null) ?? [];
}

export async function getAdminGeneralSettings(): Promise<GeneralSiteSettings> {
  await requireAdmin();
  const db = createAdminClient();
  const { data } = await db
    .from("site_settings")
    .select("setting_value")
    .eq("setting_key", "general")
    .maybeSingle();

  const defaults: GeneralSiteSettings = {
    site_name: "M. Ihwal Maulana",
    default_seo_title: "M. Ihwal Maulana — Software Engineer & Interactive Systems Developer",
    default_seo_description:
      "Personal developer portfolio, software projects, technical skills, and interactive Games Lab.",
    default_theme: "system",
    footer_text: "© 2026 M. Ihwal Maulana. Built with Next.js & Supabase.",
    nav_visibility: {
      about: true,
      skills: true,
      projects: true,
      games: true,
      experience: true,
      certificates: true,
      contact: true,
    },
  };

  if (!data?.setting_value) return defaults;
  return {
    ...defaults,
    ...(data.setting_value as Partial<GeneralSiteSettings>),
    nav_visibility: {
      ...defaults.nav_visibility,
      ...((data.setting_value as Partial<GeneralSiteSettings>).nav_visibility ?? {}),
    },
  };
}
