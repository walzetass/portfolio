import type { AstroCookies } from "astro";
import { createServerSupabase } from "@/lib/supabase/server";
import { PUBLIC_DEFAULT_LOCALE } from "@/lib/i18n/dictionaries";
import type {
  Certificate,
  Experience,
  GameWithRelations,
  GeneralSiteSettings,
  Locale,
  Profile,
  ProjectWithRelations,
  Skill,
  SocialLink,
  Technology,
} from "@/types/database";

export const DEFAULT_SITE_SETTINGS: GeneralSiteSettings = {
  site_name: "M. Ihwal Maulana",
  default_seo_title: "M. Ihwal Maulana — Software Engineer & Interactive Systems Developer",
  default_seo_description:
    "Personal developer portfolio, software projects, technical skills, and interactive Games Lab.",
  default_theme: "system",
  footer_text: "© 2026 M. Ihwal Maulana. Built with Astro & Supabase.",
  nav_visibility: {
    about: true,
    skills: true,
    projects: true,
    games: true,
    experience: true,
    certificates: true,
    blog: true,
    contact: true,
  },
};

function logQueryError(scope: string, error: { message?: string; code?: string; details?: string } | null) {
  if (!error) return;
  console.error(`[supabase:public] ${scope} failed:`, {
    code: error.code,
    message: error.message,
    details: error.details,
  });
}

export function getPublicLocale(cookies: AstroCookies): Locale {
  const val = cookies.get("NEXT_LOCALE")?.value;
  return val === "id" || val === "en" ? val : PUBLIC_DEFAULT_LOCALE;
}

export async function getPublicProfile(
  cookies: AstroCookies,
  request: Request
): Promise<Profile | null> {
  const supabase = createServerSupabase(cookies, request);
  const { data, error } = await supabase.from("profiles").select("*").limit(1).maybeSingle();
  logQueryError("getPublicProfile", error);
  if (!data) return null;
  const profile = data as Profile;
  if (!profile.email_public) {
    profile.contact_email = null;
  }
  return profile;
}

export async function getPublicSiteSettings(
  cookies: AstroCookies,
  request: Request
): Promise<GeneralSiteSettings> {
  const supabase = createServerSupabase(cookies, request);
  const { data, error } = await supabase
    .from("site_settings")
    .select("setting_value")
    .eq("setting_key", "general")
    .eq("is_public", true)
    .maybeSingle();
  logQueryError("getPublicSiteSettings", error);

  if (!data?.setting_value) return DEFAULT_SITE_SETTINGS;
  return {
    ...DEFAULT_SITE_SETTINGS,
    ...(data.setting_value as Partial<GeneralSiteSettings>),
    nav_visibility: {
      ...DEFAULT_SITE_SETTINGS.nav_visibility,
      ...((data.setting_value as Partial<GeneralSiteSettings>).nav_visibility ?? {}),
    },
  };
}

export async function getPublicSocialLinks(
  cookies: AstroCookies,
  request: Request
): Promise<SocialLink[]> {
  const supabase = createServerSupabase(cookies, request);
  const { data, error } = await supabase
    .from("social_links")
    .select("*")
    .eq("is_visible", true)
    .order("sort_order", { ascending: true });
  logQueryError("getPublicSocialLinks", error);
  return (data as SocialLink[] | null) ?? [];
}

export async function getAllTechnologies(
  cookies: AstroCookies,
  request: Request
): Promise<Technology[]> {
  const supabase = createServerSupabase(cookies, request);
  const { data } = await supabase.from("technologies").select("*").order("name");
  return (data as Technology[] | null) ?? [];
}

export async function getFeaturedProjects(
  cookies: AstroCookies,
  request: Request,
  limit = 4
): Promise<ProjectWithRelations[]> {
  const supabase = createServerSupabase(cookies, request);
  const { data, error } = await supabase
    .from("projects")
    .select(`*, project_images (*), project_technologies (technology:technologies (*))`)
    .eq("publication_status", "published")
    .eq("is_featured", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(limit);
  logQueryError("getFeaturedProjects", error);
  return mapProjects(data);
}

export async function getPublishedProjects(
  cookies: AstroCookies,
  request: Request,
  params: { search?: string; category?: string; technology?: string; status?: string; page?: number; pageSize?: number } = {}
) {
  const { search, category, technology, status, page = 1, pageSize = 9 } = params;
  const supabase = createServerSupabase(cookies, request);

  let query = supabase
    .from("projects")
    .select(`*, project_images (*), project_technologies (technology:technologies (*))`, {
      count: "exact",
    })
    .eq("publication_status", "published");

  if (category && category !== "all") query = query.eq("category", category);
  if (status && status !== "all") query = query.eq("project_status", status);
  if (search && search.trim()) {
    const q = search.trim();
    query = query.or(
      `title.ilike.%${q}%,short_description.ilike.%${q}%,title_id.ilike.%${q}%,short_description_id.ilike.%${q}%`
    );
  }

  const { data, count, error } = await query
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  logQueryError("getPublishedProjects", error);

  let mapped = mapProjects(data);
  if (technology && technology !== "all") {
    mapped = mapped.filter((p) => p.technologies?.some((t) => t.slug === technology));
  }

  const total = technology && technology !== "all" ? mapped.length : count ?? mapped.length;
  const start = (Math.max(1, page) - 1) * pageSize;

  return {
    projects: mapped.slice(start, start + pageSize),
    total,
    page: Math.max(1, page),
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getPublishedProjectBySlug(
  cookies: AstroCookies,
  request: Request,
  slug: string
): Promise<ProjectWithRelations | null> {
  const supabase = createServerSupabase(cookies, request);
  const { data } = await supabase
    .from("projects")
    .select(`*, project_images (*), project_technologies (technology:technologies (*))`)
    .eq("slug", slug)
    .eq("publication_status", "published")
    .maybeSingle();
  if (!data) return null;
  return mapProjects([data])[0] ?? null;
}

export async function getFeaturedGames(
  cookies: AstroCookies,
  request: Request,
  limit = 3
): Promise<GameWithRelations[]> {
  const supabase = createServerSupabase(cookies, request);
  const { data } = await supabase
    .from("games")
    .select(`*, game_images (*), game_technologies (technology:technologies (*))`)
    .eq("publication_status", "published")
    .eq("is_featured", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(limit);
  return mapGames(data);
}

export async function getPublishedGames(
  cookies: AstroCookies,
  request: Request,
  params: { search?: string; genre?: string; technology?: string; status?: string } = {}
): Promise<GameWithRelations[]> {
  const { search, genre, technology, status } = params;
  const supabase = createServerSupabase(cookies, request);
  let query = supabase
    .from("games")
    .select(`*, game_images (*), game_technologies (technology:technologies (*))`)
    .eq("publication_status", "published");

  if (genre && genre !== "all") query = query.eq("genre", genre);
  if (status && status !== "all") query = query.eq("game_status", status);
  if (search && search.trim()) {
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
    mapped = mapped.filter((g) => g.technologies?.some((t) => t.slug === technology));
  }
  return mapped;
}

export async function getPublishedGameBySlug(
  cookies: AstroCookies,
  request: Request,
  slug: string
): Promise<GameWithRelations | null> {
  const supabase = createServerSupabase(cookies, request);
  const { data } = await supabase
    .from("games")
    .select(`*, game_images (*), game_technologies (technology:technologies (*))`)
    .eq("slug", slug)
    .eq("publication_status", "published")
    .maybeSingle();
  if (!data) return null;
  return mapGames([data])[0] ?? null;
}

export async function getPublishedSkills(
  cookies: AstroCookies,
  request: Request
): Promise<Skill[]> {
  const supabase = createServerSupabase(cookies, request);
  const { data, error } = await supabase
    .from("skills")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  logQueryError("getPublishedSkills", error);
  return (data as Skill[] | null) ?? [];
}

export async function getPublishedExperiences(
  cookies: AstroCookies,
  request: Request,
  limit?: number
): Promise<Experience[]> {
  const supabase = createServerSupabase(cookies, request);
  let query = supabase
    .from("experiences")
    .select("*")
    .eq("publication_status", "published")
    .order("sort_order", { ascending: true })
    .order("start_date", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  logQueryError("getPublishedExperiences", error);
  return (data as Experience[] | null) ?? [];
}

export async function getPublishedCertificates(
  cookies: AstroCookies,
  request: Request,
  search?: string
): Promise<Certificate[]> {
  const supabase = createServerSupabase(cookies, request);
  let query = supabase
    .from("certificates")
    .select("*")
    .eq("publication_status", "published");
  if (search && search.trim()) {
    const q = search.trim();
    query = query.or(`title.ilike.%${q}%,issuer.ilike.%${q}%,title_id.ilike.%${q}%`);
  }
  const { data, error } = await query
    .order("sort_order", { ascending: true })
    .order("issue_date", { ascending: false });
  logQueryError("getPublishedCertificates", error);
  return (data as Certificate[] | null) ?? [];
}

function mapProjects(rows: unknown[] | null): ProjectWithRelations[] {
  if (!rows) return [];
  return rows.map((row) => {
    const r = row as ProjectWithRelations & {
      project_technologies?: Array<{ technology: Technology | null }>;
    };
    return {
      ...r,
      project_images: [...(r.project_images ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order
      ),
      technologies: (r.project_technologies ?? [])
        .map((pt) => pt.technology)
        .filter((t): t is Technology => Boolean(t)),
    };
  });
}

function mapGames(rows: unknown[] | null): GameWithRelations[] {
  if (!rows) return [];
  return rows.map((row) => {
    const r = row as GameWithRelations & {
      game_technologies?: Array<{ technology: Technology | null }>;
    };
    return {
      ...r,
      game_images: [...(r.game_images ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order
      ),
      technologies: (r.game_technologies ?? [])
        .map((gt) => gt.technology)
        .filter((t): t is Technology => Boolean(t)),
    };
  });
}
