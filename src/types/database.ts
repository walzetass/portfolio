export type PublicationStatus = "draft" | "published" | "archived";
export type ProjectStatus = "in_progress" | "completed" | "maintained" | "archived";
export type GameStatus = "prototype" | "in_development" | "playable" | "released" | "archived";
export type GameType = "web" | "desktop" | "mobile" | "hybrid";
export type EmbedProvider = "itch.io" | "play.unity.com" | "codepen.io";
export type SkillCategory =
  | "programming_languages"
  | "frontend_development"
  | "backend_development"
  | "database"
  | "mobile_development"
  | "ai_automation"
  | "tools_infrastructure";
export type ExperienceType =
  | "internship"
  | "work"
  | "organization"
  | "leadership"
  | "volunteer";
export type Locale = "en" | "id";

export interface Profile {
  id: string;
  full_name: string;
  professional_title: string;
  professional_title_id: string | null;
  short_bio: string;
  short_bio_id: string | null;
  biography: string;
  biography_id: string | null;
  avatar_url: string | null;
  location: string | null;
  contact_email: string | null;
  email_public: boolean;
  availability_status: string;
  availability_status_id: string | null;
  education_summary: string | null;
  education_summary_id: string | null;
  updated_at: string;
}

export interface AdminUser {
  user_id: string;
  role: "owner";
  created_at: string;
}

export interface Technology {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  category: string;
}

export interface ProjectImage {
  id: string;
  project_id: string;
  image_url: string;
  alt_text: string;
  sort_order: number;
}

export interface Project {
  id: string;
  title: string;
  title_id: string | null;
  slug: string;
  short_description: string;
  short_description_id: string | null;
  description: string;
  description_id: string | null;
  cover_url: string | null;
  category: string;
  project_status: ProjectStatus;
  github_url: string | null;
  demo_url: string | null;
  start_date: string | null;
  completion_date: string | null;
  is_featured: boolean;
  publication_status: PublicationStatus;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectWithRelations extends Project {
  project_images?: ProjectImage[];
  technologies?: Technology[];
}

export interface GameImage {
  id: string;
  game_id: string;
  image_url: string;
  alt_text: string;
  sort_order: number;
}

export interface Game {
  id: string;
  title: string;
  title_id: string | null;
  slug: string;
  description: string;
  description_id: string | null;
  genre: string;
  cover_url: string | null;
  game_status: GameStatus;
  game_type: GameType;
  embed_enabled: boolean;
  embed_url: string | null;
  embed_provider: EmbedProvider | null;
  sandbox_permissions: string[];
  external_play_url: string | null;
  repository_url: string | null;
  is_featured: boolean;
  publication_status: PublicationStatus;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface GameWithRelations extends Game {
  game_images?: GameImage[];
  technologies?: Technology[];
}

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  icon: string | null;
  description: string | null;
  description_id: string | null;
  proficiency_label: string | null;
  proficiency_label_id: string | null;
  sort_order: number;
  is_published: boolean;
}

export interface Experience {
  id: string;
  position: string;
  position_id: string | null;
  organization: string;
  experience_type: ExperienceType;
  description: string;
  description_id: string | null;
  location: string | null;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  sort_order: number;
  publication_status: PublicationStatus;
}

export interface Certificate {
  id: string;
  title: string;
  title_id: string | null;
  issuer: string;
  issue_date: string;
  credential_id: string | null;
  credential_url: string | null;
  file_url: string | null;
  publication_status: PublicationStatus;
  sort_order: number;
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  is_visible: boolean;
  sort_order: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  is_archived: boolean;
  created_at: string;
}

export interface MediaAsset {
  id: string;
  filename: string;
  storage_path: string;
  public_url: string;
  bucket_id: string;
  mime_type: string;
  file_size: number;
  uploaded_at: string;
}

export interface GeneralSiteSettings {
  site_name: string;
  logo_url?: string | null;
  favicon_url?: string | null;
  resume_url?: string | null;
  default_seo_title: string;
  default_seo_description: string;
  og_image_url?: string | null;
  default_theme: "light" | "dark" | "system";
  accent_color?: string;
  whatsapp_number?: string;
  whatsapp_message?: string;
  footer_text: string;
  nav_visibility: {
    about: boolean;
    skills: boolean;
    projects: boolean;
    games: boolean;
    experience: boolean;
    certificates: boolean;
    blog?: boolean;
    contact: boolean;
  };
}
