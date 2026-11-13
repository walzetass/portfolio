-- 0001_initial_schema.sql
-- Personal Developer Platform (Portfolio & CMS) — Core PostgreSQL Schema
-- Aligned with PRD v1.0 + Bilingual EN/ID & Games Lab Extensions

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Shared updated_at trigger function (UTC)
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- A. profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  professional_title TEXT NOT NULL,
  professional_title_id TEXT,
  short_bio TEXT NOT NULL,
  short_bio_id TEXT,
  biography TEXT NOT NULL DEFAULT '',
  biography_id TEXT,
  avatar_url TEXT,
  location TEXT,
  contact_email TEXT,
  email_public BOOLEAN NOT NULL DEFAULT false,
  availability_status TEXT NOT NULL DEFAULT 'available',
  availability_status_id TEXT,
  education_summary TEXT,
  education_summary_id TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- B. admin_users
CREATE TABLE public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'owner' CHECK (role IN ('owner')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- C. projects
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  title_id TEXT,
  slug TEXT NOT NULL UNIQUE,
  short_description TEXT NOT NULL DEFAULT '',
  short_description_id TEXT,
  description TEXT NOT NULL DEFAULT '',
  description_id TEXT,
  cover_url TEXT,
  category TEXT NOT NULL DEFAULT 'web',
  project_status TEXT NOT NULL DEFAULT 'completed' CHECK (project_status IN ('in_progress', 'completed', 'maintained', 'archived')),
  github_url TEXT,
  demo_url TEXT,
  start_date DATE,
  completion_date DATE,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  publication_status TEXT NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'published', 'archived')),
  seo_title TEXT,
  seo_description TEXT,
  published_at TIMESTAMPTZ,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_projects_slug ON public.projects(slug);
CREATE INDEX idx_projects_pub_status ON public.projects(publication_status);
CREATE INDEX idx_projects_featured ON public.projects(is_featured) WHERE is_featured = true;
CREATE INDEX idx_projects_sort_order ON public.projects(sort_order ASC, created_at DESC);

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- D. project_images
CREATE TABLE public.project_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX idx_project_images_project_id ON public.project_images(project_id);

-- E. technologies
CREATE TABLE public.technologies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  icon TEXT,
  category TEXT NOT NULL DEFAULT 'other'
);

CREATE INDEX idx_technologies_slug ON public.technologies(slug);

-- F. project_technologies
CREATE TABLE public.project_technologies (
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  technology_id UUID NOT NULL REFERENCES public.technologies(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, technology_id)
);

CREATE INDEX idx_project_technologies_tech_id ON public.project_technologies(technology_id);

-- G. games (with Games Lab embed_provider & sandbox_permissions)
CREATE TABLE public.games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  title_id TEXT,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  description_id TEXT,
  genre TEXT NOT NULL DEFAULT 'arcade',
  cover_url TEXT,
  game_status TEXT NOT NULL DEFAULT 'playable' CHECK (game_status IN ('prototype', 'in_development', 'playable', 'released', 'archived')),
  game_type TEXT NOT NULL DEFAULT 'web' CHECK (game_type IN ('web', 'desktop', 'mobile', 'hybrid')),
  embed_enabled BOOLEAN NOT NULL DEFAULT false,
  embed_url TEXT,
  embed_provider TEXT CHECK (embed_provider IS NULL OR embed_provider IN ('itch.io', 'play.unity.com', 'codepen.io')),
  sandbox_permissions TEXT[] NOT NULL DEFAULT ARRAY['allow-scripts', 'allow-same-origin']::TEXT[],
  external_play_url TEXT,
  repository_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  publication_status TEXT NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'published', 'archived')),
  seo_title TEXT,
  seo_description TEXT,
  published_at TIMESTAMPTZ,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_games_slug ON public.games(slug);
CREATE INDEX idx_games_pub_status ON public.games(publication_status);
CREATE INDEX idx_games_featured ON public.games(is_featured) WHERE is_featured = true;
CREATE INDEX idx_games_genre ON public.games(genre);

CREATE TRIGGER trg_games_updated_at
  BEFORE UPDATE ON public.games
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- H. game_images
CREATE TABLE public.game_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX idx_game_images_game_id ON public.game_images(game_id);

-- Optional game_technologies join table for Games Lab technology filtering
CREATE TABLE public.game_technologies (
  game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  technology_id UUID NOT NULL REFERENCES public.technologies(id) ON DELETE CASCADE,
  PRIMARY KEY (game_id, technology_id)
);

CREATE INDEX idx_game_technologies_tech_id ON public.game_technologies(technology_id);

-- I. skills
CREATE TABLE public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'programming_languages',
    'frontend_development',
    'backend_development',
    'database',
    'mobile_development',
    'ai_automation',
    'tools_infrastructure'
  )),
  icon TEXT,
  description TEXT,
  description_id TEXT,
  proficiency_label TEXT,
  proficiency_label_id TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true
);

CREATE INDEX idx_skills_category ON public.skills(category);
CREATE INDEX idx_skills_published ON public.skills(is_published);

-- J. experiences
CREATE TABLE public.experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  position TEXT NOT NULL,
  position_id TEXT,
  organization TEXT NOT NULL,
  experience_type TEXT NOT NULL DEFAULT 'work' CHECK (experience_type IN ('internship', 'work', 'organization', 'leadership', 'volunteer')),
  description TEXT NOT NULL DEFAULT '',
  description_id TEXT,
  location TEXT,
  start_date DATE NOT NULL,
  end_date DATE,
  is_current BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  publication_status TEXT NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'published', 'archived'))
);

CREATE INDEX idx_experiences_pub_status ON public.experiences(publication_status);
CREATE INDEX idx_experiences_sort_order ON public.experiences(sort_order ASC, start_date DESC);

-- K. certificates
CREATE TABLE public.certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  title_id TEXT,
  issuer TEXT NOT NULL,
  issue_date DATE NOT NULL,
  credential_id TEXT,
  credential_url TEXT,
  file_url TEXT,
  publication_status TEXT NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'published', 'archived')),
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX idx_certificates_pub_status ON public.certificates(publication_status);

-- L. social_links
CREATE TABLE public.social_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL,
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- M. contact_messages
CREATE TABLE public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  is_archived BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_contact_messages_created_at ON public.contact_messages(created_at DESC);
CREATE INDEX idx_contact_messages_unread ON public.contact_messages(is_read) WHERE is_read = false;

-- N. media_assets
CREATE TABLE public.media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename TEXT NOT NULL,
  storage_path TEXT NOT NULL UNIQUE,
  public_url TEXT NOT NULL,
  bucket_id TEXT NOT NULL DEFAULT 'portfolio-public',
  mime_type TEXT NOT NULL,
  file_size BIGINT NOT NULL CHECK (file_size >= 0),
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_media_assets_uploaded_at ON public.media_assets(uploaded_at DESC);

-- O. site_settings
CREATE TABLE public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT NOT NULL UNIQUE,
  setting_value JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_public BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
