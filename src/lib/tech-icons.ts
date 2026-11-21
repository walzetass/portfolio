import * as simpleIcons from "simple-icons";
import type { SimpleIcon } from "simple-icons";

export interface TechIconMeta {
  slug: string | null;
  hex: string;
  svgPath: string | null;
  palette: [string, string, string];
  style: "banded" | "terrestrial" | "gas" | "cratered" | "crystal";
  hasRing?: boolean;
  sizeWeight?: number;
}

const ICON_ALIAS_MAP: Record<string, string> = {
  typescript: "siTypescript",
  ts: "siTypescript",
  javascript: "siJavascript",
  js: "siJavascript",
  react: "siReact",
  reactjs: "siReact",
  "react.js": "siReact",
  "react native": "siReact",
  nextjs: "siNextdotjs",
  "next.js": "siNextdotjs",
  next: "siNextdotjs",
  nodejs: "siNodedotjs",
  "node.js": "siNodedotjs",
  node: "siNodedotjs",
  python: "siPython",
  flutter: "siFlutter",
  dart: "siDart",
  php: "siPhp",
  laravel: "siLaravel",
  postgresql: "siPostgresql",
  postgres: "siPostgresql",
  supabase: "siSupabase",
  tailwind: "siTailwindcss",
  tailwindcss: "siTailwindcss",
  "tailwind css": "siTailwindcss",
  docker: "siDocker",
  astro: "siAstro",
  mysql: "siMysql",
  mongodb: "siMongodb",
  firebase: "siFirebase",
  redis: "siRedis",
  sqlite: "siSqlite",
  prisma: "siPrisma",
  graphql: "siGraphql",
  git: "siGit",
  github: "siGithub",
  gitlab: "siGitlab",
  linux: "siLinux",
  ubuntu: "siUbuntu",
  vercel: "siVercel",
  cloudflare: "siCloudflare",
  nginx: "siNginx",
  figma: "siFigma",
  vite: "siVite",
  vue: "siVuedotjs",
  "vue.js": "siVuedotjs",
  vuejs: "siVuedotjs",
  nuxt: "siNuxt",
  "nuxt.js": "siNuxt",
  svelte: "siSvelte",
  angular: "siAngular",
  express: "siExpress",
  "express.js": "siExpress",
  nestjs: "siNestjs",
  "nest.js": "siNestjs",
  fastapi: "siFastapi",
  django: "siDjango",
  flask: "siFlask",
  go: "siGo",
  golang: "siGo",
  rust: "siRust",
  java: "siOpenjdk",
  kotlin: "siKotlin",
  swift: "siSwift",
  "c++": "siCplusplus",
  cpp: "siCplusplus",
  "c#": "siDotnet",
  csharp: "siDotnet",
  ".net": "siDotnet",
  html: "siHtml5",
  html5: "siHtml5",
  css: "siCss",
  css3: "siCss",
  sass: "siSass",
  scss: "siSass",
  threejs: "siThreedotjs",
  "three.js": "siThreedotjs",
  openai: "siOpenai",
  gemini: "siGooglegemini",
  "google gemini": "siGooglegemini",
  n8n: "siN8n",
  langchain: "siLangchain",
  pytorch: "siPytorch",
  tensorflow: "siTensorflow",
  pandas: "siPandas",
  "rest api": "siOpenapiinitiative",
  rest: "siOpenapiinitiative",
  postman: "siPostman",
  kubernetes: "siKubernetes",
  aws: "siAmazonwebservices",
  gcp: "siGooglecloud",
  "google cloud": "siGooglecloud",
  electron: "siElectron",
  unity: "siUnity",
  godot: "siGodotengine",
  blender: "siBlender",
  wordpress: "siWordpress",
  bootstrap: "siBootstrap",
  bun: "siBun",
  pnpm: "siPnpm",
  npm: "siNpm",
  "vs code": "siVisualstudiocode",
  vscode: "siVisualstudiocode",
  websocket: "siSocketdotio",
  "socket.io": "siSocketdotio",
  drizzle: "siDrizzle",
  zod: "siZod",
};

const PLANET_PROFILES: Record<
  string,
  {
    palette: [string, string, string];
    style: TechIconMeta["style"];
    hasRing?: boolean;
    sizeWeight?: number;
  }
> = {
  typescript: { palette: ["#3178C6", "#163B6B", "#7CC4FA"], style: "terrestrial", sizeWeight: 1.18 },
  javascript: { palette: ["#E8C928", "#7D6608", "#FFF099"], style: "gas", sizeWeight: 1.12 },
  react: { palette: ["#45C4E8", "#0F4C69", "#A8EEFF"], style: "gas", hasRing: true, sizeWeight: 1.2 },
  nextdotjs: { palette: ["#CBD5E1", "#1E293B", "#F8FAFC"], style: "cratered", sizeWeight: 1.15 },
  nodedotjs: { palette: ["#5FA04E", "#1C4521", "#A7E895"], style: "terrestrial", sizeWeight: 1.14 },
  python: { palette: ["#3776AB", "#1A3B5C", "#FFD43B"], style: "banded", sizeWeight: 1.18 },
  flutter: { palette: ["#42A5F5", "#0B3D75", "#8CE0FF"], style: "crystal", hasRing: true, sizeWeight: 1.16 },
  dart: { palette: ["#0175C2", "#093459", "#54C5F8"], style: "crystal", sizeWeight: 0.96 },
  php: { palette: ["#777BB4", "#2E3059", "#B8BCEB"], style: "gas", sizeWeight: 1.02 },
  laravel: { palette: ["#FF2D20", "#6B120C", "#FF8A80"], style: "banded", sizeWeight: 1.1 },
  postgresql: { palette: ["#4169E1", "#182C61", "#93B4FF"], style: "terrestrial", sizeWeight: 1.14 },
  supabase: { palette: ["#3ECF8E", "#0F402C", "#8AF0C2"], style: "crystal", sizeWeight: 1.12 },
  tailwindcss: { palette: ["#06B6D4", "#0C4A6E", "#67E8F9"], style: "gas", sizeWeight: 1.05 },
  docker: { palette: ["#2496ED", "#0D3B66", "#7CC8FF"], style: "banded", hasRing: true, sizeWeight: 1.08 },
  astro: { palette: ["#BC52EE", "#3A1557", "#FF7B3B"], style: "gas", hasRing: true, sizeWeight: 1.14 },
  mysql: { palette: ["#4479A1", "#1A354D", "#F29111"], style: "banded", sizeWeight: 1.02 },
  mongodb: { palette: ["#47A248", "#173D1A", "#92E393"], style: "terrestrial", sizeWeight: 1.04 },
  firebase: { palette: ["#F59E0B", "#78350F", "#FDE68A"], style: "banded", sizeWeight: 1.0 },
  git: { palette: ["#F05032", "#6E1E10", "#FF9B85"], style: "cratered", sizeWeight: 0.96 },
  linux: { palette: ["#EAB308", "#27272A", "#FEF08A"], style: "cratered", sizeWeight: 0.98 },
  threedotjs: { palette: ["#A855F7", "#2E1065", "#E9D5FF"], style: "crystal", hasRing: true, sizeWeight: 1.06 },
  googlegemini: { palette: ["#8B5CF6", "#1E1B4B", "#60A5FA"], style: "crystal", hasRing: true, sizeWeight: 1.08 },
  openai: { palette: ["#10A37F", "#0A3D31", "#6EE7B7"], style: "crystal", sizeWeight: 1.08 },
  n8n: { palette: ["#EA4B71", "#6B1228", "#FFA3B8"], style: "banded", sizeWeight: 1.02 },
};

const iconRegistry = simpleIcons as unknown as Record<string, SimpleIcon | undefined>;

let normalizedLookup: Map<string, SimpleIcon> | null = null;
function getNormalizedLookup(): Map<string, SimpleIcon> {
  if (normalizedLookup) return normalizedLookup;
  normalizedLookup = new Map();
  for (const key of Object.keys(iconRegistry)) {
    if (!key.startsWith("si")) continue;
    const item = iconRegistry[key];
    if (!item || typeof item !== "object" || !item.slug || !item.path) continue;
    normalizedLookup.set(item.slug.toLowerCase(), item);
    normalizedLookup.set(item.title.toLowerCase().replace(/[^a-z0-9]/g, ""), item);
  }
  return normalizedLookup;
}

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace("#", "");
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
  const r = Math.min(255, Math.max(0, Math.round(((num >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((num >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((num & 255) * factor)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function lightenHex(hex: string, amount: number): string {
  const clean = hex.replace("#", "");
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
  const r = Math.min(255, Math.round(((num >> 16) & 255) + (255 - ((num >> 16) & 255)) * amount));
  const g = Math.min(255, Math.round(((num >> 8) & 255) + (255 - ((num >> 8) & 255)) * amount));
  const b = Math.min(255, Math.round((num & 255) + (255 - (num & 255)) * amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

const FALLBACK_STYLES: TechIconMeta["style"][] = [
  "banded",
  "terrestrial",
  "gas",
  "cratered",
  "crystal",
];

export function resolveTechIcon(name: string, index = 0): TechIconMeta {
  const raw = name.trim().toLowerCase();
  const compact = raw.replace(/[^a-z0-9]/g, "");

  let icon: SimpleIcon | undefined;
  const aliasKey = ICON_ALIAS_MAP[raw] || ICON_ALIAS_MAP[compact];
  if (aliasKey) {
    icon = iconRegistry[aliasKey];
  }
  if (!icon) {
    const lookup = getNormalizedLookup();
    icon = lookup.get(raw) || lookup.get(compact);
  }
  if (!icon) {
    // Try matching the primary token before "/" or "(" e.g. "React / Next.js" or "PostgreSQL (Supabase)"
    const firstPart = raw.split(/[/(,&]/)[0]?.trim() || "";
    const firstCompact = firstPart.replace(/[^a-z0-9]/g, "");
    const firstAlias = ICON_ALIAS_MAP[firstPart] || ICON_ALIAS_MAP[firstCompact];
    if (firstAlias) {
      icon = iconRegistry[firstAlias];
    } else if (firstCompact) {
      const lookup = getNormalizedLookup();
      icon = lookup.get(firstPart) || lookup.get(firstCompact);
    }
  }

  const hex = icon ? `#${icon.hex}` : "#8B5CF6";
  const slug = icon?.slug ?? null;
  const profile = slug ? PLANET_PROFILES[slug] : undefined;

  if (profile) {
    return {
      slug,
      hex,
      svgPath: icon?.path ?? null,
      palette: profile.palette,
      style: profile.style,
      hasRing: profile.hasRing,
      sizeWeight: profile.sizeWeight ?? 1,
    };
  }

  // Derive rich planetary palette from the official brand hex
  const isVeryDark = parseInt(hex.slice(1, 3), 16) + parseInt(hex.slice(3, 5), 16) + parseInt(hex.slice(5, 7), 16) < 110;
  const base = isVeryDark ? "#94A3B8" : hex;
  return {
    slug,
    hex,
    svgPath: icon?.path ?? null,
    palette: [base, shadeHex(base, 0.36), lightenHex(base, 0.42)],
    style: FALLBACK_STYLES[index % FALLBACK_STYLES.length],
    hasRing: false,
    sizeWeight: 1,
  };
}
