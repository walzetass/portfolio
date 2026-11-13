# Personal Developer Platform — M. Ihwal Maulana

Modern Editorial Personal Developer Portfolio, Games Lab, and Admin CMS built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

## Tech Stack
- **Framework**: Next.js 16 (App Router, Turbopack)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4 + Editorial Design Tokens (Light/Dark mode)
- **Backend & Auth**: Supabase (PostgreSQL, Auth, Storage, Row Level Security)
- **Validation & Forms**: Zod + React Hook Form
- **Rich Text**: `react-markdown` + `remark-gfm` + `rehype-sanitize`
- **Package Manager**: `pnpm`

## Getting Started
See [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) for local Supabase setup (`supabase start`) and [docs/DATABASE.md](./docs/DATABASE.md) for the database schema and RLS security model.

## Scripts
- `pnpm dev` — Start local development server
- `pnpm build` — Build for production
- `pnpm typecheck` — Run TypeScript typechecking (`tsc --noEmit`)
- `pnpm lint` — Run ESLint
- `pnpm test` — Run Vitest unit & security tests
