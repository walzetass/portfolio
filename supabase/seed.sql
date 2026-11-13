-- supabase/seed.sql
-- Minimal starter configuration for local development (no fake production projects)

INSERT INTO public.profiles (
  full_name,
  professional_title,
  professional_title_id,
  short_bio,
  short_bio_id,
  biography,
  biography_id,
  location,
  email_public,
  availability_status,
  availability_status_id
)
SELECT
  'M. Ihwal Maulana',
  'Software Engineer & Interactive Systems Developer',
  'Software Engineer & Pengembang Sistem Interaktif',
  'Designing and building reliable web applications, developer tools, and interactive games with a focus on clarity and performance.',
  'Merancang dan membangun aplikasi web yang andal, developer tools, dan game interaktif dengan fokus pada kejelasan dan performa.',
  'I am a software developer focused on full-stack web engineering, interactive systems, and clean product architecture.',
  'Saya adalah pengembang perangkat lunak yang berfokus pada rekayasa web full-stack, sistem interaktif, dan arsitektur produk yang rapi.',
  'Indonesia',
  false,
  'Open to opportunities',
  'Terbuka untuk peluang baru'
WHERE NOT EXISTS (SELECT 1 FROM public.profiles);

INSERT INTO public.site_settings (setting_key, setting_value, is_public)
VALUES
  (
    'general',
    '{
      "site_name": "M. Ihwal Maulana",
      "default_seo_title": "M. Ihwal Maulana — Software Engineer & Interactive Systems Developer",
      "default_seo_description": "Personal developer portfolio, software projects, technical skills, and interactive Games Lab.",
      "default_theme": "system",
      "footer_text": "© 2026 M. Ihwal Maulana. Built with Next.js & Supabase.",
      "nav_visibility": {
        "about": true,
        "skills": true,
        "projects": true,
        "games": true,
        "experience": true,
        "certificates": true,
        "contact": true
      }
    }'::jsonb,
    true
  )
ON CONFLICT (setting_key) DO NOTHING;

INSERT INTO public.technologies (name, slug, category)
VALUES
  ('TypeScript', 'typescript', 'language'),
  ('Next.js', 'nextjs', 'frontend'),
  ('React', 'react', 'frontend'),
  ('Tailwind CSS', 'tailwind-css', 'frontend'),
  ('PostgreSQL', 'postgresql', 'database'),
  ('Supabase', 'supabase', 'backend'),
  ('Godot', 'godot', 'game'),
  ('Unity', 'unity', 'game')
ON CONFLICT (slug) DO NOTHING;
