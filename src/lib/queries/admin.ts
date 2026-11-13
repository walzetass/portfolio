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
  const supabase = createAdminClient();

  const [
    projectsRes,
    gamesRes,
    skillsRes,
    experiencesRes,
    certificatesRes,
    unreadMessagesRes,
    recentProjectsRes,
    recentMessagesRes,
  ] = await Promise.all([
    supabase.from("projects").select("id, publication_status", { count: "exact" }),
    supabase.from("games").select("id, publication_status", { count: "exact" }),
    supabase.from("skills").select("id", { count: "exact" }),
    supabase.from("experiences").select("id", { count: "exact" }),
    supabase.from("certificates").select("id", { count: "exact" }),
    supabase
      .from("contact_messages")
      .select("id", { count: "exact" })
      .eq("is_read", false)
      .eq("is_archived", false),
    supabase
      .from("projects")
      .select("id, title, slug, publication_status, updated_at")
      .order("updated_at", { ascending: false })
      .limit(5),
    supabase
      .from("contact_messages")
      .select("id, name, subject, is_read, created_at")
      .eq("is_archived", false)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  return {
    counts: {
      projects: projectsRes.count ?? 0,
      publishedProjects: (projectsRes.data ?? []).filter(
        (p) => p.publication_status === "published"
      ).length,
      games: gamesRes.count ?? 0,
      publishedGames: (gamesRes.data ?? []).filter(
        (g) => g.publication_status === "published"
      ).length,
      skills: skillsRes.count ?? 0,
      experiences: experiencesRes.count ?? 0,
      certificates: certificatesRes.count ?? 0,
      unreadMessages: unreadMessagesRes.count ?? 0,
    },
    recentProjects: recentProjectsRes.data ?? [],
    recentMessages: recentMessagesRes.data ?? [],
  };
}

export async function getAdminProjects(): Promise<ProjectWithRelations[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("projects")
    .select(
      `
      *,
      project_images (*),
      project_technologies (
        technologies (*)
      )
    `
    )
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (data ?? []).map((row: Record<string, unknown>) => {
    const pt = (row.project_technologies as { technologies: Technology }[] | null) ?? [];
    return {
      ...(row as unknown as ProjectWithRelations),
      technologies: pt.map((item) => item.technologies).filter(Boolean),
    };
  });
}

export async function getAdminProjectById(id: string): Promise<ProjectWithRelations | null> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("projects")
    .select(
      `
      *,
      project_images (*),
      project_technologies (
        technologies (*)
      )
    `
    )
    .eq("id", id)
    .maybeSingle();

  if (!data) return null;
  const pt = (data.project_technologies as { technologies: Technology }[] | null) ?? [];
  return {
    ...(data as unknown as ProjectWithRelations),
    technologies: pt.map((item) => item.technologies).filter(Boolean),
  };
}

export async function getAdminGames(): Promise<GameWithRelations[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("games")
    .select(
      `
      *,
      game_images (*),
      game_technologies (
        technologies (*)
      )
    `
    )
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (data ?? []).map((row: Record<string, unknown>) => {
    const gt = (row.game_technologies as { technologies: Technology }[] | null) ?? [];
    return {
      ...(row as unknown as GameWithRelations),
      technologies: gt.map((item) => item.technologies).filter(Boolean),
    };
  });
}

export async function getAdminGameById(id: string): Promise<GameWithRelations | null> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("games")
    .select(
      `
      *,
      game_images (*),
      game_technologies (
        technologies (*)
      )
    `
    )
    .eq("id", id)
    .maybeSingle();

  if (!data) return null;
  const gt = (data.game_technologies as { technologies: Technology }[] | null) ?? [];
  return {
    ...(data as unknown as GameWithRelations),
    technologies: gt.map((item) => item.technologies).filter(Boolean),
  };
}

export async function getAllTechnologies(): Promise<Technology[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("technologies")
    .select("*")
    .order("name", { ascending: true });
  return (data ?? []) as Technology[];
}

export async function getAdminSkills(): Promise<Skill[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("skills")
    .select("*")
    .order("category", { ascending: true })
    .order("sort_order", { ascending: true });
  return (data ?? []) as Skill[];
}

export async function getAdminExperiences(): Promise<Experience[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("experiences")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("start_date", { ascending: false });
  return (data ?? []) as Experience[];
}

export async function getAdminCertificates(): Promise<Certificate[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("certificates")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("issue_date", { ascending: false });
  return (data ?? []) as Certificate[];
}

export async function getAdminProfileAndLinks(): Promise<{
  profile: Profile | null;
  socialLinks: SocialLink[];
}> {
  const supabase = createAdminClient();
  const [profileRes, linksRes] = await Promise.all([
    supabase.from("profiles").select("*").limit(1).maybeSingle(),
    supabase
      .from("social_links")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);

  return {
    profile: (profileRes.data as Profile | null) ?? null,
    socialLinks: (linksRes.data as SocialLink[] | null) ?? [],
  };
}

export async function getAdminMediaAssets(): Promise<MediaAsset[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("media_assets")
    .select("*")
    .order("uploaded_at", { ascending: false });
  return (data ?? []) as MediaAsset[];
}

export async function getAdminContactMessages(): Promise<ContactMessage[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });
  return (data ?? []) as ContactMessage[];
}

export async function getAdminSiteSettings(): Promise<GeneralSiteSettings | null> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("site_settings")
    .select("setting_value")
    .eq("setting_key", "general")
    .maybeSingle();
  return (data?.setting_value as GeneralSiteSettings | null) ?? null;
}
