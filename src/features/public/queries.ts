import { createClient } from "@/lib/supabase/server";
import type {
  Certificate,
  Experience,
  GameWithRelations,
  GeneralSiteSettings,
  Profile,
  ProjectWithRelations,
  Skill,
  SocialLink,
  Technology,
} from "@/types/database";

const DEFAULT_SETTINGS: GeneralSiteSettings = {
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

export async function getPublicProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (!data) return null;

  const profile = data as Profile;
  if (!profile.email_public) {
    profile.contact_email = null;
  }
  return profile;
}

export async function getPublicSiteSettings(): Promise<GeneralSiteSettings> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("site_settings")
    .select("setting_value")
    .eq("setting_key", "general")
    .eq("is_public", true)
    .maybeSingle();

  if (!data?.setting_value) {
    return DEFAULT_SETTINGS;
  }

  return {
    ...DEFAULT_SETTINGS,
    ...(data.setting_value as Partial<GeneralSiteSettings>),
    nav_visibility: {
      ...DEFAULT_SETTINGS.nav_visibility,
      ...((data.setting_value as Partial<GeneralSiteSettings>).nav_visibility ?? {}),
    },
  };
}

export async function getPublicSocialLinks(): Promise<SocialLink[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("social_links")
    .select("*")
    .eq("is_visible", true)
    .order("sort_order", { ascending: true });

  return (data as SocialLink[] | null) ?? [];
}

export async function getAllTechnologies(): Promise<Technology[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("technologies")
    .select("*")
    .order("name", { ascending: true });

  return (data as Technology[] | null) ?? [];
}

export async function getFeaturedProjects(limit = 4): Promise<ProjectWithRelations[]> {
  const supabase = await createClient();
  const { data } = await supabase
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
    .eq("publication_status", "published")
    .eq("is_featured", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(limit);

  return mapProjects(data);
}

export interface ProjectFilterParams {
  search?: string;
  category?: string;
  technology?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}

export async function getPublishedProjects(params: ProjectFilterParams = {}) {
  const { search, category, technology, status, page = 1, pageSize = 9 } = params;
  const supabase = await createClient();

  let query = supabase
    .from("projects")
    .select(
      `
      *,
      project_images (*),
      project_technologies (
        technology:technologies (*)
      )
    `,
      { count: "exact" }
    )
    .eq("publication_status", "published");

  if (category && category !== "all") {
    query = query.eq("category", category);
  }
  if (status && status !== "all") {
    query = query.eq("project_status", status);
  }
  if (search && search.trim().length > 0) {
    const q = search.trim();
    query = query.or(
      `title.ilike.%${q}%,short_description.ilike.%${q}%,title_id.ilike.%${q}%,short_description_id.ilike.%${q}%`
    );
  }

  const { data, count } = await query
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  let mapped = mapProjects(data);

  if (technology && technology !== "all") {
    mapped = mapped.filter((p) =>
      p.technologies?.some((t) => t.slug === technology)
    );
  }

  const total = technology && technology !== "all" ? mapped.length : count ?? mapped.length;
  const start = (Math.max(1, page) - 1) * pageSize;
  const paginated = mapped.slice(start, start + pageSize);

  return {
    projects: paginated,
    total,
    page: Math.max(1, page),
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getPublishedProjectBySlug(
  slug: string
): Promise<ProjectWithRelations | null> {
  const supabase = await createClient();
  const { data } = await supabase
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
    .eq("slug", slug)
    .eq("publication_status", "published")
    .maybeSingle();

  if (!data) return null;
  return mapProjects([data])[0] ?? null;
}

export async function getFeaturedGames(limit = 3): Promise<GameWithRelations[]> {
  const supabase = await createClient();
  const { data } = await supabase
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
    .eq("publication_status", "published")
    .eq("is_featured", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(limit);

  return mapGames(data);
}

export interface GameFilterParams {
  search?: string;
  genre?: string;
  technology?: string;
  status?: string;
}

export async function getPublishedGames(
  params: GameFilterParams = {}
): Promise<GameWithRelations[]> {
  const { search, genre, technology, status } = params;
  const supabase = await createClient();

  let query = supabase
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
    .eq("publication_status", "published");

  if (genre && genre !== "all") {
    query = query.eq("genre", genre);
  }
  if (status && status !== "all") {
    query = query.eq("game_status", status);
  }
  if (search && search.trim().length > 0) {
    const q = search.trim();
    query = query.or(
      `title.ilike.%${q}%,description.ilike.%${q}%,title_id.ilike.%${q}%,description_id.ilike.%${q}%`
    );
  }

  const { data } = await query
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  let mapped = mapGames(data);
  if (technology && technology !== "all") {
    mapped = mapped.filter((g) =>
      g.technologies?.some((t) => t.slug === technology)
    );
  }

  return mapped;
}

export async function getPublishedGameBySlug(
  slug: string
): Promise<GameWithRelations | null> {
  const supabase = await createClient();
  const { data } = await supabase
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
    .eq("slug", slug)
    .eq("publication_status", "published")
    .maybeSingle();

  if (!data) return null;
  return mapGames([data])[0] ?? null;
}

export async function getPublishedSkills(): Promise<Skill[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("skills")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  return (data as Skill[] | null) ?? [];
}

export async function getPublishedExperiences(limit?: number): Promise<Experience[]> {
  const supabase = await createClient();
  let query = supabase
    .from("experiences")
    .select("*")
    .eq("publication_status", "published")
    .order("sort_order", { ascending: true })
    .order("start_date", { ascending: false });

  if (limit) {
    query = query.limit(limit);
  }

  const { data } = await query;
  return (data as Experience[] | null) ?? [];
}

export async function getPublishedCertificates(search?: string): Promise<Certificate[]> {
  const supabase = await createClient();
  let query = supabase
    .from("certificates")
    .select("*")
    .eq("publication_status", "published");

  if (search && search.trim().length > 0) {
    const q = search.trim();
    query = query.or(`title.ilike.%${q}%,issuer.ilike.%${q}%,title_id.ilike.%${q}%`);
  }

  const { data } = await query
    .order("sort_order", { ascending: true })
    .order("issue_date", { ascending: false });

  return (data as Certificate[] | null) ?? [];
}

function mapProjects(rows: unknown[] | null): ProjectWithRelations[] {
  if (!rows) return [];
  return rows.map((row) => {
    const r = row as ProjectWithRelations & {
      project_technologies?: Array<{ technology: Technology | null }>;
    };
    const technologies = (r.project_technologies ?? [])
      .map((pt) => pt.technology)
      .filter((t): t is Technology => Boolean(t));
    const images = [...(r.project_images ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    );
    return {
      ...r,
      project_images: images,
      technologies,
    };
  });
}

function mapGames(rows: unknown[] | null): GameWithRelations[] {
  if (!rows) return [];
  return rows.map((row) => {
    const r = row as GameWithRelations & {
      game_technologies?: Array<{ technology: Technology | null }>;
    };
    const technologies = (r.game_technologies ?? [])
      .map((gt) => gt.technology)
      .filter((t): t is Technology => Boolean(t));
    const images = [...(r.game_images ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    );
    return {
      ...r,
      game_images: images,
      technologies,
    };
  });
}
