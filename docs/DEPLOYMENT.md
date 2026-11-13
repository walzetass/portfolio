# Deployment & Local Development Guide (`docs/DEPLOYMENT.md`)

## Local Development (Docker + Supabase CLI)
1. Ensure Docker is running.
2. Start local Supabase:
   ```bash
   supabase start
   ```
3. Copy `.env.example` to `.env.local` and populate `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` from `supabase status`. Set a strong `RATE_LIMIT_SECRET`.
4. Install dependencies and start Next.js:
   ```bash
   pnpm install
   pnpm dev
   ```

## Initializing the Admin Account
1. Create the owner user in Supabase Auth (Studio or `supabase auth` / SQL).
2. Insert the user's UUID into `public.admin_users`:
   ```sql
   INSERT INTO public.admin_users (user_id, role)
   VALUES ('<AUTH_USER_UUID>', 'owner');
   ```

## Production Deployment (Vercel + Supabase)
1. Link your production Supabase project only when authorized (`supabase link`) and push migrations (`supabase db push`).
2. Configure environment variables in Vercel (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RATE_LIMIT_SECRET`, `NEXT_PUBLIC_SITE_URL`).
3. Never expose `SUPABASE_SERVICE_ROLE_KEY` or `RATE_LIMIT_SECRET` to client bundles.
