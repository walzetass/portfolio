import type { Locale } from "@/types/database";

export interface BlogPost {
  slug: string;
  publishedAt: string;
  readingTimeMinutes: number;
  tags: string[];
  title: string;
  title_id: string;
  excerpt: string;
  excerpt_id: string;
  content: string;
  content_id: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "astro-ssr-supabase-rls-architecture",
    publishedAt: "2026-12-18",
    readingTimeMinutes: 5,
    tags: ["Astro", "Supabase", "Security", "PostgreSQL"],
    title: "Designing a Secure Portfolio & CMS with Astro SSR and Supabase RLS",
    title_id: "Merancang Portfolio & CMS Aman dengan Astro SSR dan Supabase RLS",
    excerpt:
      "How separating public read policies from owner-only mutations at the PostgreSQL layer eliminates accidental data leaks.",
    excerpt_id:
      "Bagaimana pemisahan policy baca publik dan mutasi khusus owner di level PostgreSQL mencegah kebocoran data.",
    content: `## Why Row Level Security Matters Even on a Personal Platform

Most portfolio sites either hardcode content in static files or expose a thin API layer with ad-hoc auth checks. When you add a real Admin CMS, contact inbox, and media library, authorization needs to be enforced where the data actually lives: inside PostgreSQL.

## Enforcing Boundaries at the Database Layer

Every table in this platform enables **Row Level Security (RLS)**:

- **Public visitors** (\`anon\`) can only \`SELECT\` rows explicitly marked \`publication_status = 'published'\` or \`is_visible = true\`.
- **Private tables** such as \`contact_messages\`, \`media_assets\`, and \`contact_rate_limits\` have zero anonymous read policies.
- **Owner mutations** verify \`auth.uid()\` against \`public.admin_users\` inside a \`SECURITY DEFINER\` helper (\`public.is_admin()\`).

## Defense in Depth in Astro Middleware

On top of PostgreSQL RLS, every mutating HTTP request passes through Astro middleware with proxy-aware \`Origin\` / \`Sec-Fetch-Site\` CSRF validation, security headers, and HMAC-hashed IP rate limiting backed by an atomic PostgreSQL RPC.

The result is a fast SSR application where draft content, admin routes, and private contact submissions stay isolated by default.`,
    content_id: `## Mengapa Row Level Security Penting di Platform Personal

Kebanyakan website portfolio hanya menyimpan konten secara statis atau memakai lapisan API tipis dengan pengecekan autentikasi seadanya. Saat sebuah portfolio berkembang menjadi Admin CMS lengkap dengan inbox pesan dan pustaka media, otorisasi wajib ditegakkan langsung di tempat data tersimpan: **PostgreSQL**.

## Membatasi Akses di Level Database

Setiap tabel di platform ini mengaktifkan **Row Level Security (RLS)**:

- **Pengunjung publik** (\`anon\`) hanya bisa \`SELECT\` baris yang berstatus \`publication_status = 'published'\` atau \`is_visible = true\`.
- **Tabel privat** seperti \`contact_messages\`, \`media_assets\`, dan \`contact_rate_limits\` tidak memiliki policy baca publik sama sekali.
- **Aksi Admin (owner)** memverifikasi \`auth.uid()\` terhadap \`public.admin_users\` lewat fungsi \`SECURITY DEFINER\` (\`public.is_admin()\`).

## Lapisan Pertahanan Tambahan di Astro Middleware

Di atas RLS PostgreSQL, setiap request mutasi melewati Astro middleware dengan validasi CSRF berbasis \`Origin\` & \`Sec-Fetch-Site\`, header keamanan HTTP, serta rate limiting IP ter-hash (HMAC-SHA256) via RPC PostgreSQL atomik.

Hasilnya adalah aplikasi SSR yang cepat dengan isolasi ketat antara konten publik, draf, dan data admin.`,
  },
  {
    slug: "threejs-3d-skills-solar-system",
    publishedAt: "2026-12-10",
    readingTimeMinutes: 4,
    tags: ["Three.js", "WebGL", "UX", "Performance"],
    title: "Building an Interactive 3D Skills Solar System with Three.js",
    title_id: "Membangun Visualisasi Skill 3D Tata Surya Interaktif dengan Three.js",
    excerpt:
      "Turning a flat list of developer skills into a responsive, lazy-loaded WebGL orbit scene without hurting initial page load.",
    excerpt_id:
      "Mengubah daftar skill datar menjadi visualisasi orbit WebGL responsif yang di-lazy-load tanpa membebani kecepatan halaman.",
    content: `## Making Technical Skills Memorable Without Sacrificing Usability

Skill bars and generic badge walls rarely communicate how technologies fit together. Mapping skill categories onto orbital rings around a central core turns browsing a tech stack into an interactive exploration—while still keeping an accessible structured fallback list underneath.

## Key Engineering Decisions

1. **Dynamic Canvas Textures for Crisp Icons**: Instead of loading dozens of external texture images over the network, brand icons from \`simple-icons\` are rendered cleanly onto offscreen canvases and bound as GPU textures.
2. **Lazy Initialization**: The Three.js bundle is isolated to the \`/skills\` page and initialized only when the canvas enters the viewport, keeping the homepage completely free of WebGL overhead.
3. **Responsive Camera & Touch Support**: Orbital radii, pixel ratio caps (\`Math.min(devicePixelRatio, 2)\`), and pointer controls adapt automatically between mobile touch screens and desktop monitors.

Good visual polish should feel effortless—fast to load, smooth at 60fps, and graceful when reduced motion is preferred.`,
    content_id: `## Membuat Daftar Keahlian Lebih Berkesan Tanpa Mengorbankan UX

Daftar badge atau progress bar skill sering kali terasa monoton. Dengan memetakan kategori keahlian ke orbit planet di sekitar inti tata surya, pengunjung bisa mengeksplorasi tech stack secara interaktif—sambil tetap menyediakan daftar terstruktur yang aksesibel di bawahnya.

## Keputusan Teknis Utama

1. **Tekstur Canvas Dinamis untuk Ikon Tajam**: Alih-alih memuat puluhan file gambar eksternal, ikon resmi dari \`simple-icons\` dirender ke offscreen canvas lalu dijadikan tekstur GPU.
2. **Lazy Initialization**: Bundle Three.js diisolasi khusus di halaman \`/skills\` dan hanya diinisialisasi saat canvas masuk viewport, sehingga beranda tetap ringan tanpa beban WebGL.
3. **Responsif di Mobile & Desktop**: Radius orbit, batas \`devicePixelRatio\` maksimal 2, serta kontrol pointer/sentuh menyesuaikan otomatis ukuran layar.

Visual yang baik harus terasa ringan: cepat dimuat, mulus di 60fps, dan tetap menghormati preferensi *reduced motion*.`,
  },
  {
    slug: "edge-caching-security-hardening-vercel",
    publishedAt: "2026-12-22",
    readingTimeMinutes: 4,
    tags: ["Performance", "Vercel", "Web Vitals", "DevOps"],
    title: "Cutting SSR TTFB and Hardening Production Headers on Vercel",
    title_id: "Memangkas TTFB SSR dan Memperketat Header Keamanan di Vercel",
    excerpt:
      "Practical optimizations that dropped Time-to-First-Byte and asset payloads: regional co-location, WebP compression, CSP, and CI checks.",
    excerpt_id:
      "Optimasi praktis yang memangkas TTFB dan ukuran aset: co-location region Singapore, kompresi WebP, CSP, dan CI otomatis.",
    content: `## Finding the Real Bottlenecks in Production

Measuring the live site revealed two classic SSR traps:

- **Cross-region latency**: The serverless runtime defaulted to US East (\`iad1\`), adding unnecessary round-trip time for Southeast Asian visitors and regional database queries.
- **Uncompressed hero PNGs**: Two portrait PNG assets totaled over **2.1 MB**, directly slowing Largest Contentful Paint (LCP).

## What Changed

1. **Co-located Compute (\`sin1\`)**: Pinning Vercel functions to Singapore drastically reduces network latency to both Indonesian users and Asian Supabase clusters.
2. **Smart Edge Caching**: Public \`GET\` pages serve \`Cache-Control: public, s-maxage=60, stale-while-revalidate=300\` while keeping \`/admin/*\` and \`/api/*\` strictly \`no-store\`.
3. **WebP Asset Pipeline**: Converting the hero portraits to WebP with explicit \`width\` and \`height\` attributes cut image payload by over **90%** (from ~2.1 MB down to ~147 KB) while eliminating layout shift.
4. **CSP & Automated CI**: Adding a strict Content-Security-Policy header and a GitHub Actions workflow (\`typecheck\` + \`test\` + \`build\`) ensures every deployment stays both fast and verifiable.`,
    content_id: `## Menemukan Bottleneck Nyata di Production

Pengukuran langsung pada situs production mengungkap dua jebakan klasik aplikasi SSR:

- **Latensi lintas benua**: Serverless function default berjalan di US East (\`iad1\`), menambah waktu bolak-balik cukup tinggi bagi pengunjung Asia Tenggara dan query database.
- **Aset hero PNG belum terkompresi**: Dua gambar portrait PNG berukuran total lebih dari **2,1 MB**, memperlambat *Largest Contentful Paint (LCP)*.

## Optimasi yang Diterapkan

1. **Region Singapore (\`sin1\`)**: Menempatkan serverless function di Singapore memangkas latensi jaringan secara drastis ke pengunjung Indonesia maupun cluster Supabase Asia.
2. **Edge Caching Cerdas**: Halaman publik \`GET\` mengirim \`Cache-Control: public, s-maxage=60, stale-while-revalidate=300\`, sementara \`/admin/*\` dan \`/api/*\` tetap ketat \`no-store\`.
3. **Kompresi WebP**: Mengonversi portrait hero ke WebP dengan atribut \`width\` & \`height\` memangkas ukuran file lebih dari **90%** (dari ~2,1 MB menjadi ~147 KB) sekaligus mencegah *layout shift*.
4. **CSP & CI Otomatis**: Menambahkan header *Content-Security-Policy* serta workflow GitHub Actions (\`typecheck\` + \`test\` + \`build\`) memastikan setiap rilis tetap aman dan teruji.`,
  },
];

export function getAllBlogPosts(): BlogPost[] {
  return [...BLOG_POSTS].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getBlogPostBySlug(slug: string): BlogPost | null {
  return BLOG_POSTS.find((p) => p.slug === slug) ?? null;
}

export function getBlogField(
  post: BlogPost,
  field: "title" | "excerpt" | "content",
  locale: Locale
): string {
  if (locale === "id") {
    const idKey = `${field}_id` as "title_id" | "excerpt_id" | "content_id";
    return post[idKey] || post[field];
  }
  return post[field];
}
