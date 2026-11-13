import { z } from "zod";
import { validateEmbedUrl, sanitizeSandboxPermissions } from "@/lib/security/embed";

const optionalHttpUrl = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http(s) URL" }
  )
  .nullable()
  .optional()
  .transform((val) => (val === "" ? null : val ?? null));

const optionalString = z
  .string()
  .trim()
  .nullable()
  .optional()
  .transform((val) => (val === "" ? null : val ?? null));

export const publicationStatusSchema = z.enum(["draft", "published", "archived"]);

export const projectSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(160),
  title_id: optionalString,
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens"),
  short_description: z.string().trim().min(10, "Short description is required").max(400),
  short_description_id: optionalString,
  description: z.string().trim().min(10, "Full description is required"),
  description_id: optionalString,
  cover_url: optionalHttpUrl,
  category: z.string().trim().min(2).max(80),
  project_status: z.enum(["in_progress", "completed", "maintained", "archived"]),
  github_url: optionalHttpUrl,
  demo_url: optionalHttpUrl,
  start_date: optionalString,
  completion_date: optionalString,
  is_featured: z.boolean().default(false),
  publication_status: publicationStatusSchema.default("draft"),
  seo_title: optionalString,
  seo_description: optionalString,
  sort_order: z.coerce.number().int().min(0).default(0),
});

export const gameSchema = z
  .object({
    title: z.string().trim().min(2).max(160),
    title_id: optionalString,
    slug: z
      .string()
      .trim()
      .min(2)
      .max(160)
      .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens"),
    description: z.string().trim().min(10),
    description_id: optionalString,
    genre: z.string().trim().min(2).max(80),
    cover_url: optionalHttpUrl,
    game_status: z.enum(["prototype", "in_development", "playable", "released", "archived"]),
    game_type: z.enum(["web", "desktop", "mobile", "hybrid"]),
    embed_enabled: z.boolean().default(false),
    embed_url: optionalHttpUrl,
    embed_provider: z.enum(["itch.io", "play.unity.com", "codepen.io"]).nullable().optional(),
    sandbox_permissions: z
      .array(z.string())
      .optional()
      .transform((perms) => sanitizeSandboxPermissions(perms)),
    external_play_url: optionalHttpUrl,
    repository_url: optionalHttpUrl,
    is_featured: z.boolean().default(false),
    publication_status: publicationStatusSchema.default("draft"),
    seo_title: optionalString,
    seo_description: optionalString,
    sort_order: z.coerce.number().int().min(0).default(0),
  })
  .superRefine((data, ctx) => {
    if (data.embed_enabled) {
      if (!data.embed_url) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["embed_url"],
          message: "Embed URL is required when embed is enabled",
        });
        return;
      }
      const check = validateEmbedUrl(data.embed_url, data.embed_provider ?? null);
      if (!check.valid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["embed_url"],
          message: check.reason ?? "Embed URL host is not allowlisted",
        });
      }
    }
  });

export const skillSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: z.enum([
    "programming_languages",
    "frontend_development",
    "backend_development",
    "database",
    "mobile_development",
    "ai_automation",
    "tools_infrastructure",
  ]),
  icon: optionalString,
  description: optionalString,
  description_id: optionalString,
  proficiency_label: optionalString,
  proficiency_label_id: optionalString,
  sort_order: z.coerce.number().int().min(0).default(0),
  is_published: z.boolean().default(true),
});

export const experienceSchema = z.object({
  position: z.string().trim().min(2).max(160),
  position_id: optionalString,
  organization: z.string().trim().min(2).max(160),
  experience_type: z.enum(["internship", "work", "organization", "leadership", "volunteer"]),
  description: z.string().trim().min(5),
  description_id: optionalString,
  location: optionalString,
  start_date: z.string().trim().min(4),
  end_date: optionalString,
  is_current: z.boolean().default(false),
  sort_order: z.coerce.number().int().min(0).default(0),
  publication_status: publicationStatusSchema.default("draft"),
});

export const certificateSchema = z.object({
  title: z.string().trim().min(2).max(200),
  title_id: optionalString,
  issuer: z.string().trim().min(2).max(160),
  issue_date: z.string().trim().min(4),
  credential_id: optionalString,
  credential_url: optionalHttpUrl,
  file_url: optionalHttpUrl,
  publication_status: publicationStatusSchema.default("draft"),
  sort_order: z.coerce.number().int().min(0).default(0),
});

export const profileSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  professional_title: z.string().trim().min(2).max(160),
  professional_title_id: optionalString,
  short_bio: z.string().trim().min(10).max(500),
  short_bio_id: optionalString,
  biography: z.string().trim().min(10),
  biography_id: optionalString,
  avatar_url: optionalHttpUrl,
  location: optionalString,
  contact_email: z.string().trim().email().nullable().optional().or(z.literal("")),
  email_public: z.boolean().default(false),
  availability_status: z.string().trim().min(2).max(120),
  availability_status_id: optionalString,
  education_summary: optionalString,
  education_summary_id: optionalString,
});

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  email: z.string().trim().email("Please provide a valid email address").max(160),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters").max(200),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(5000),
  website: z.string().max(0, "Spam detected").optional().default(""),
});
