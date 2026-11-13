-- 0002_rls_and_storage.sql
-- Row Level Security (RLS) and Storage Bucket Policies

-- Helper function: checks whether current authenticated user is an owner in admin_users
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
      AND role = 'owner'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- profiles: public read, admin full CRUD
CREATE POLICY "profiles_public_read"
  ON public.profiles FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "profiles_admin_all"
  ON public.profiles FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- admin_users: strictly admin read/manage (users can also read their own row to check status)
CREATE POLICY "admin_users_self_read"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "admin_users_admin_manage"
  ON public.admin_users FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- projects: anon/auth read only published, admin full CRUD
CREATE POLICY "projects_public_read_published"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (publication_status = 'published');

CREATE POLICY "projects_admin_all"
  ON public.projects FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- project_images: readable if parent project is published, admin full CRUD
CREATE POLICY "project_images_public_read"
  ON public.project_images FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_images.project_id
        AND p.publication_status = 'published'
    )
  );

CREATE POLICY "project_images_admin_all"
  ON public.project_images FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- technologies: public read, admin full CRUD
CREATE POLICY "technologies_public_read"
  ON public.technologies FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "technologies_admin_all"
  ON public.technologies FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- project_technologies: readable if parent project is published, admin full CRUD
CREATE POLICY "project_technologies_public_read"
  ON public.project_technologies FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_technologies.project_id
        AND p.publication_status = 'published'
    )
  );

CREATE POLICY "project_technologies_admin_all"
  ON public.project_technologies FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- games: public read published, admin full CRUD
CREATE POLICY "games_public_read_published"
  ON public.games FOR SELECT
  TO anon, authenticated
  USING (publication_status = 'published');

CREATE POLICY "games_admin_all"
  ON public.games FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- game_images: readable if parent game is published, admin full CRUD
CREATE POLICY "game_images_public_read"
  ON public.game_images FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.games g
      WHERE g.id = game_images.game_id
        AND g.publication_status = 'published'
    )
  );

CREATE POLICY "game_images_admin_all"
  ON public.game_images FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- game_technologies: readable if parent game is published, admin full CRUD
CREATE POLICY "game_technologies_public_read"
  ON public.game_technologies FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.games g
      WHERE g.id = game_technologies.game_id
        AND g.publication_status = 'published'
    )
  );

CREATE POLICY "game_technologies_admin_all"
  ON public.game_technologies FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- skills: public read published, admin full CRUD
CREATE POLICY "skills_public_read_published"
  ON public.skills FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

CREATE POLICY "skills_admin_all"
  ON public.skills FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- experiences: public read published, admin full CRUD
CREATE POLICY "experiences_public_read_published"
  ON public.experiences FOR SELECT
  TO anon, authenticated
  USING (publication_status = 'published');

CREATE POLICY "experiences_admin_all"
  ON public.experiences FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- certificates: public read published, admin full CRUD
CREATE POLICY "certificates_public_read_published"
  ON public.certificates FOR SELECT
  TO anon, authenticated
  USING (publication_status = 'published');

CREATE POLICY "certificates_admin_all"
  ON public.certificates FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- social_links: public read visible, admin full CRUD
CREATE POLICY "social_links_public_read_visible"
  ON public.social_links FOR SELECT
  TO anon, authenticated
  USING (is_visible = true);

CREATE POLICY "social_links_admin_all"
  ON public.social_links FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- contact_messages: denied to anon/non-admin; inserted via server-side service role after rate-limit & Zod validation; admin full CRUD
CREATE POLICY "contact_messages_admin_all"
  ON public.contact_messages FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- media_assets: admin only
CREATE POLICY "media_assets_admin_all"
  ON public.media_assets FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- site_settings: public read only public-safe settings, admin full CRUD
CREATE POLICY "site_settings_public_read"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (is_public = true);

CREATE POLICY "site_settings_admin_all"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Storage Buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'portfolio-public',
    'portfolio-public',
    true,
    5242880, -- 5MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'certificates',
    'certificates',
    true,
    10485760, -- 10MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  ),
  (
    'portfolio-private',
    'portfolio-private',
    false,
    10485760, -- 10MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  )
ON CONFLICT (id) DO NOTHING;

-- Storage RLS Policies
CREATE POLICY "public_read_portfolio_public"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'portfolio-public');

CREATE POLICY "public_read_certificates"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'certificates');

CREATE POLICY "admin_manage_portfolio_public"
  ON storage.objects FOR ALL
  TO authenticated
  USING (bucket_id IN ('portfolio-public', 'certificates', 'portfolio-private') AND public.is_admin())
  WITH CHECK (bucket_id IN ('portfolio-public', 'certificates', 'portfolio-private') AND public.is_admin());
