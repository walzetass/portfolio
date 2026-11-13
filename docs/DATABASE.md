# Database Architecture (`docs/DATABASE.md`)

## Overview
The Personal Developer Platform uses **Supabase PostgreSQL** with UUID primary keys, UTC `TIMESTAMPTZ` timestamps, strict foreign key `ON DELETE` rules, and **Row Level Security (RLS)** enabled on every table.

## Migrations
Located in `supabase/migrations/`:
1. `0001_initial_schema.sql`: Core 15 PRD tables (`profiles`, `admin_users`, `projects`, `project_images`, `technologies`, `project_technologies`, `games`, `game_images`, `game_technologies`, `skills`, `experiences`, `certificates`, `social_links`, `contact_messages`, `media_assets`, `site_settings`), bilingual `_id` columns, Games Lab `embed_provider` & `sandbox_permissions`, indexes, and `set_updated_at()` triggers.
2. `0002_rls_and_storage.sql`: `public.is_admin()` `SECURITY DEFINER` function, strict RLS policies separating public `published` content from admin CRUD, and Storage buckets (`portfolio-public`, `certificates`, `portfolio-private`).
3. `0003_rate_limiting.sql`: `contact_rate_limits` table (RLS enabled, zero public policies) and `public.check_contact_rate_limit(...)` atomic PostgreSQL RPC with opportunistic cleanup of expired records.

## Security Model
- **Anonymous / Public**: Can only `SELECT` rows where `publication_status = 'published'` (or `is_published = true` / `is_visible = true` / `is_public = true`). Cannot access `draft`, `archived`, `contact_messages`, `media_assets`, or `contact_rate_limits`.
- **Admin (`owner`)**: Verified via `auth.uid()` matching `public.admin_users.user_id` with `role = 'owner'`.
- **Rate Limiting**: Client IP addresses are hashed server-side using HMAC-SHA256 (`RATE_LIMIT_SECRET`) before calling `check_contact_rate_limit` via `service_role`.
