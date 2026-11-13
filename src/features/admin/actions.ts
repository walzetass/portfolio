"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  certificateSchema,
  experienceSchema,
  gameSchema,
  profileSchema,
  projectSchema,
  skillSchema,
} from "@/lib/validations/schemas";
import { slugify } from "@/lib/utils";
import type { GeneralSiteSettings } from "@/types/database";

function revalidateAllPublic() {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/skills");
  revalidatePath("/projects");
  revalidatePath("/games");
  revalidatePath("/experience");
  revalidatePath("/certificates");
  revalidatePath("/contact");
  revalidatePath("/sitemap.xml");
}

/* ---------------- PROJECTS ---------------- */

export async function saveProjectAction(
  id: string | null,
  payload: unknown,
  technologyIds: string[],
  galleryUrls: Array<{ image_url: string; alt_text: string }>
): Promise<{ ok: boolean; id?: string; error?: string }> {
  await requireAdmin();
  const parsed = projectSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Data proyek tidak valid" };
  }

  const db = createAdminClient();
  const data = parsed.data;
  const publishedAt =
    data.publication_status === "published" ? new Date().toISOString() : null;

  let projectId = id;

  if (projectId) {
    const { error } = await db
      .from("projects")
      .update({
        ...data,
        published_at: publishedAt,
      })
      .eq("id", projectId);

    if (error) return { ok: false, error: error.message };
  } else {
    const { data: inserted, error } = await db
      .from("projects")
      .insert({
        ...data,
        published_at: publishedAt,
      })
      .select("id")
      .single();

    if (error || !inserted) {
      return { ok: false, error: error?.message ?? "Gagal membuat proyek" };
    }
    projectId = inserted.id;
  }

  // Sync technologies
  await db.from("project_technologies").delete().eq("project_id", projectId);
  if (technologyIds.length > 0) {
    await db.from("project_technologies").insert(
      technologyIds.map((techId) => ({
        project_id: projectId!,
        technology_id: techId,
      }))
    );
  }

  // Sync gallery images
  await db.from("project_images").delete().eq("project_id", projectId);
  if (galleryUrls.length > 0) {
    await db.from("project_images").insert(
      galleryUrls.map((img, idx) => ({
        project_id: projectId!,
        image_url: img.image_url,
        alt_text: img.alt_text,
        sort_order: idx,
      }))
    );
  }

  revalidateAllPublic();
  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  return { ok: true, id: projectId ?? undefined };
}

export async function deleteProjectAction(id: string) {
  await requireAdmin();
  const db = createAdminClient();
  await db.from("projects").delete().eq("id", id);
  revalidateAllPublic();
  revalidatePath("/admin/projects");
  revalidatePath("/admin");
}

export async function createTechnologyAction(name: string, category = "other") {
  await requireAdmin();
  const cleanName = name.trim();
  if (!cleanName) return { ok: false, error: "Nama teknologi wajib diisi" };

  const db = createAdminClient();
  const slug = slugify(cleanName);
  const { data, error } = await db
    .from("technologies")
    .upsert({ name: cleanName, slug, category }, { onConflict: "slug" })
    .select("*")
    .single();

  if (error) return { ok: false, error: error.message };
  return { ok: true, technology: data };
}

/* ---------------- GAMES ---------------- */

export async function saveGameAction(
  id: string | null,
  payload: unknown,
  technologyIds: string[],
  screenshots: Array<{ image_url: string; alt_text: string }>
): Promise<{ ok: boolean; id?: string; error?: string }> {
  await requireAdmin();
  const parsed = gameSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Data game tidak valid" };
  }

  const db = createAdminClient();
  const data = parsed.data;
  const publishedAt =
    data.publication_status === "published" ? new Date().toISOString() : null;

  let gameId = id;

  if (gameId) {
    const { error } = await db
      .from("games")
      .update({
        ...data,
        published_at: publishedAt,
      })
      .eq("id", gameId);

    if (error) return { ok: false, error: error.message };
  } else {
    const { data: inserted, error } = await db
      .from("games")
      .insert({
        ...data,
        published_at: publishedAt,
      })
      .select("id")
      .single();

    if (error || !inserted) {
      return { ok: false, error: error?.message ?? "Gagal menambahkan game" };
    }
    gameId = inserted.id;
  }

  await db.from("game_technologies").delete().eq("game_id", gameId);
  if (technologyIds.length > 0) {
    await db.from("game_technologies").insert(
      technologyIds.map((techId) => ({
        game_id: gameId!,
        technology_id: techId,
      }))
    );
  }

  await db.from("game_images").delete().eq("game_id", gameId);
  if (screenshots.length > 0) {
    await db.from("game_images").insert(
      screenshots.map((img, idx) => ({
        game_id: gameId!,
        image_url: img.image_url,
        alt_text: img.alt_text,
        sort_order: idx,
      }))
    );
  }

  revalidateAllPublic();
  revalidatePath("/admin/games");
  revalidatePath("/admin");
  return { ok: true, id: gameId ?? undefined };
}

export async function deleteGameAction(id: string) {
  await requireAdmin();
  const db = createAdminClient();
  await db.from("games").delete().eq("id", id);
  revalidateAllPublic();
  revalidatePath("/admin/games");
  revalidatePath("/admin");
}

/* ---------------- SKILLS ---------------- */

export async function saveSkillAction(id: string | null, payload: unknown) {
  await requireAdmin();
  const parsed = skillSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Data keahlian tidak valid" };
  }
  const db = createAdminClient();
  if (id) {
    const { error } = await db.from("skills").update(parsed.data).eq("id", id);
    if (error) return { ok: false, error: error.message };
  } else {
    const { error } = await db.from("skills").insert(parsed.data);
    if (error) return { ok: false, error: error.message };
  }
  revalidateAllPublic();
  revalidatePath("/admin/skills");
  revalidatePath("/admin");
  return { ok: true };
}

export async function deleteSkillAction(id: string) {
  await requireAdmin();
  const db = createAdminClient();
  await db.from("skills").delete().eq("id", id);
  revalidateAllPublic();
  revalidatePath("/admin/skills");
  revalidatePath("/admin");
}

/* ---------------- EXPERIENCES ---------------- */

export async function saveExperienceAction(id: string | null, payload: unknown) {
  await requireAdmin();
  const parsed = experienceSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Data pengalaman tidak valid" };
  }
  const db = createAdminClient();
  if (id) {
    const { error } = await db.from("experiences").update(parsed.data).eq("id", id);
    if (error) return { ok: false, error: error.message };
  } else {
    const { error } = await db.from("experiences").insert(parsed.data);
    if (error) return { ok: false, error: error.message };
  }
  revalidateAllPublic();
  revalidatePath("/admin/experience");
  return { ok: true };
}

export async function deleteExperienceAction(id: string) {
  await requireAdmin();
  const db = createAdminClient();
  await db.from("experiences").delete().eq("id", id);
  revalidateAllPublic();
  revalidatePath("/admin/experience");
}

/* ---------------- CERTIFICATES ---------------- */

export async function saveCertificateAction(id: string | null, payload: unknown) {
  await requireAdmin();
  const parsed = certificateSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Data sertifikat tidak valid" };
  }
  const db = createAdminClient();
  if (id) {
    const { error } = await db.from("certificates").update(parsed.data).eq("id", id);
    if (error) return { ok: false, error: error.message };
  } else {
    const { error } = await db.from("certificates").insert(parsed.data);
    if (error) return { ok: false, error: error.message };
  }
  revalidateAllPublic();
  revalidatePath("/admin/certificates");
  revalidatePath("/admin");
  return { ok: true };
}

export async function deleteCertificateAction(id: string) {
  await requireAdmin();
  const db = createAdminClient();
  await db.from("certificates").delete().eq("id", id);
  revalidateAllPublic();
  revalidatePath("/admin/certificates");
  revalidatePath("/admin");
}

/* ---------------- PROFILE & SOCIAL LINKS ---------------- */

export async function saveProfileAction(id: string | null, payload: unknown) {
  await requireAdmin();
  const parsed = profileSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Data profil tidak valid" };
  }
  const db = createAdminClient();
  const values = {
    ...parsed.data,
    contact_email: parsed.data.contact_email || null,
  };
  if (id) {
    const { error } = await db.from("profiles").update(values).eq("id", id);
    if (error) return { ok: false, error: error.message };
  } else {
    const { error } = await db.from("profiles").insert(values);
    if (error) return { ok: false, error: error.message };
  }
  revalidateAllPublic();
  revalidatePath("/admin/about");
  return { ok: true };
}

export async function saveSocialLinkAction(payload: {
  platform: string;
  label: string;
  url: string;
  is_visible: boolean;
  sort_order: number;
}) {
  await requireAdmin();
  const db = createAdminClient();
  const { error } = await db.from("social_links").insert(payload);
  if (error) return { ok: false, error: error.message };
  revalidateAllPublic();
  revalidatePath("/admin/about");
  return { ok: true };
}

export async function deleteSocialLinkAction(id: string) {
  await requireAdmin();
  const db = createAdminClient();
  await db.from("social_links").delete().eq("id", id);
  revalidateAllPublic();
  revalidatePath("/admin/about");
}

/* ---------------- MEDIA ---------------- */

export async function deleteMediaAssetAction(id: string) {
  await requireAdmin();
  const db = createAdminClient();
  const { data: asset } = await db
    .from("media_assets")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (asset) {
    await db.storage.from(asset.bucket_id).remove([asset.storage_path]);
    await db.from("media_assets").delete().eq("id", id);
  }
  revalidatePath("/admin/media");
}

/* ---------------- MESSAGES ---------------- */

export async function updateMessageStatusAction(
  id: string,
  updates: { is_read?: boolean; is_archived?: boolean }
) {
  await requireAdmin();
  const db = createAdminClient();
  await db.from("contact_messages").update(updates).eq("id", id);
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

export async function deleteMessageAction(id: string) {
  await requireAdmin();
  const db = createAdminClient();
  await db.from("contact_messages").delete().eq("id", id);
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

/* ---------------- SITE SETTINGS ---------------- */

export async function saveSiteSettingsAction(settings: GeneralSiteSettings) {
  await requireAdmin();
  const db = createAdminClient();
  const { error } = await db.from("site_settings").upsert(
    {
      setting_key: "general",
      setting_value: settings,
      is_public: true,
    },
    { onConflict: "setting_key" }
  );

  if (error) return { ok: false, error: error.message };
  revalidateAllPublic();
  revalidatePath("/admin/settings");
  return { ok: true };
}
