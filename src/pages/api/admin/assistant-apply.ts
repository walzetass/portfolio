import type { APIRoute } from "astro";
import { getAdminUser } from "@/lib/supabase/auth";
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
import { normalizeHexColor } from "@/lib/theme";
import type { GeneralSiteSettings } from "@/types/database";

async function syncTechnologies(
  supabase: ReturnType<typeof createAdminClient>,
  techNames: unknown,
  joinTable: "project_technologies" | "game_technologies",
  fkColumn: "project_id" | "game_id",
  parentId: string
) {
  if (!Array.isArray(techNames)) return;
  const cleanNames = Array.from(
    new Set(techNames.map((n) => String(n).trim()).filter(Boolean))
  );
  await supabase.from(joinTable).delete().eq(fkColumn, parentId);
  if (cleanNames.length === 0) return;

  const { data: existing } = await supabase.from("technologies").select("id, name, slug");
  const existingList = existing ?? [];
  const techIds: string[] = [];

  for (const name of cleanNames) {
    const slug = slugify(name);
    const found = existingList.find(
      (t) => t.name.toLowerCase() === name.toLowerCase() || t.slug === slug
    );
    if (found) {
      techIds.push(found.id);
    } else if (slug) {
      const { data: inserted } = await supabase
        .from("technologies")
        .insert({ name, slug, category: "general" })
        .select("id")
        .single();
      if (inserted?.id) techIds.push(inserted.id);
    }
  }

  if (techIds.length > 0) {
    await supabase.from(joinTable).insert(
      techIds.map((techId) => ({
        [fkColumn]: parentId,
        technology_id: techId,
      }))
    );
  }
}

export const POST: APIRoute = async ({ request, cookies }) => {
  const admin = await getAdminUser(cookies, request);
  if (!admin) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const body = (await request.json()) as {
      type?: string;
      payload?: Record<string, unknown>;
    };
    const type = body.type ?? "";
    const payload = body.payload ?? {};
    const supabase = createAdminClient();

    if (type === "create_project" || type === "update_project") {
      let existingProject: Record<string, unknown> = {};
      if (type === "update_project") {
        const id = String(payload.id ?? "");
        if (!id) {
          return new Response(JSON.stringify({ error: "ID project wajib diisi." }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }
        const { data: found } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
        if (!found) {
          return new Response(JSON.stringify({ error: "Project tidak ditemukan." }), {
            status: 404,
            headers: { "Content-Type": "application/json" },
          });
        }
        existingProject = found as Record<string, unknown>;
      }

      const merged = { ...existingProject, ...payload };
      const title = String(merged.title ?? "").trim();
      const rawSlug = String(merged.slug ?? "").trim() || slugify(title);
      const parsed = projectSchema.safeParse({
        title,
        title_id: merged.title_id ?? null,
        slug: rawSlug,
        short_description: merged.short_description ?? "",
        short_description_id: merged.short_description_id ?? null,
        description: merged.description ?? "",
        description_id: merged.description_id ?? null,
        cover_url: merged.cover_url ?? null,
        category: merged.category ?? "Web Application",
        project_status: merged.project_status ?? "completed",
        github_url: merged.github_url ?? null,
        demo_url: merged.demo_url ?? null,
        is_featured: Boolean(merged.is_featured),
        publication_status: merged.publication_status ?? "published",
        sort_order: Number.isFinite(Number(merged.sort_order)) ? Number(merged.sort_order) : 0,
      });

      if (!parsed.success) {
        return new Response(
          JSON.stringify({ error: parsed.error.issues[0]?.message ?? "Data project tidak valid." }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }

      if (type === "create_project") {
        const { data: created, error } = await supabase
          .from("projects")
          .insert({
            ...parsed.data,
            published_at:
              parsed.data.publication_status === "published" ? new Date().toISOString() : null,
          })
          .select("id")
          .single();
        if (error || !created) {
          return new Response(JSON.stringify({ error: error?.message ?? "Gagal membuat project." }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
        await syncTechnologies(
          supabase,
          payload.technology_names,
          "project_technologies",
          "project_id",
          created.id
        );
        return new Response(
          JSON.stringify({
            ok: true,
            message: `Project "${parsed.data.title}" berhasil dibuat!`,
            link: `/admin/projects/${created.id}`,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      } else {
        const id = String(payload.id ?? "");
        if (!id) {
          return new Response(JSON.stringify({ error: "ID project wajib diisi." }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }
        const { error } = await supabase
          .from("projects")
          .update({
            ...parsed.data,
            published_at:
              parsed.data.publication_status === "published" ? new Date().toISOString() : null,
          })
          .eq("id", id);
        if (error) {
          return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
        if (Array.isArray(payload.technology_names)) {
          await syncTechnologies(
            supabase,
            payload.technology_names,
            "project_technologies",
            "project_id",
            id
          );
        }
        return new Response(
          JSON.stringify({
            ok: true,
            message: `Project "${parsed.data.title}" berhasil diperbarui!`,
            link: `/admin/projects/${id}`,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    if (type === "delete_project") {
      const id = String(payload.id ?? "");
      if (!id) {
        return new Response(JSON.stringify({ error: "ID project tidak ditemukan." }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      }
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({ ok: true, message: "Project berhasil dihapus.", link: "/admin/projects" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    if (type === "create_game" || type === "update_game") {
      let existingGame: Record<string, unknown> = {};
      if (type === "update_game") {
        const id = String(payload.id ?? "");
        if (!id) {
          return new Response(JSON.stringify({ error: "ID game wajib diisi." }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }
        const { data: found } = await supabase.from("games").select("*").eq("id", id).maybeSingle();
        if (!found) {
          return new Response(JSON.stringify({ error: "Game tidak ditemukan." }), {
            status: 404,
            headers: { "Content-Type": "application/json" },
          });
        }
        existingGame = found as Record<string, unknown>;
      }

      const mergedGame = { ...existingGame, ...payload };
      const title = String(mergedGame.title ?? "").trim();
      const rawSlug = String(mergedGame.slug ?? "").trim() || slugify(title);
      const parsed = gameSchema.safeParse({
        title,
        title_id: mergedGame.title_id ?? null,
        slug: rawSlug,
        description: mergedGame.description ?? "",
        description_id: mergedGame.description_id ?? null,
        genre: mergedGame.genre ?? "Arcade",
        cover_url: mergedGame.cover_url ?? null,
        game_status: mergedGame.game_status ?? "playable",
        game_type: mergedGame.game_type ?? "web",
        embed_enabled: Boolean(mergedGame.embed_enabled),
        embed_url: mergedGame.embed_url ?? null,
        embed_provider: mergedGame.embed_provider ?? null,
        external_play_url: mergedGame.external_play_url ?? null,
        repository_url: mergedGame.repository_url ?? null,
        is_featured: Boolean(mergedGame.is_featured),
        publication_status: mergedGame.publication_status ?? "published",
        sort_order: mergedGame.sort_order ?? 0,
      });

      if (!parsed.success) {
        return new Response(
          JSON.stringify({ error: parsed.error.issues[0]?.message ?? "Data game tidak valid." }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }

      if (type === "create_game") {
        const { data: created, error } = await supabase
          .from("games")
          .insert({
            ...parsed.data,
            published_at:
              parsed.data.publication_status === "published" ? new Date().toISOString() : null,
          })
          .select("id")
          .single();
        if (error || !created) {
          return new Response(JSON.stringify({ error: error?.message ?? "Gagal membuat game." }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
        await syncTechnologies(
          supabase,
          payload.technology_names,
          "game_technologies",
          "game_id",
          created.id
        );
        return new Response(
          JSON.stringify({
            ok: true,
            message: `Game "${parsed.data.title}" berhasil dibuat!`,
            link: `/admin/games/${created.id}`,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      } else {
        const id = String(payload.id ?? "");
        const { error } = await supabase.from("games").update(parsed.data).eq("id", id);
        if (error) {
          return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
        if (Array.isArray(payload.technology_names)) {
          await syncTechnologies(
            supabase,
            payload.technology_names,
            "game_technologies",
            "game_id",
            id
          );
        }
        return new Response(
          JSON.stringify({
            ok: true,
            message: `Game "${parsed.data.title}" berhasil diperbarui!`,
            link: `/admin/games/${id}`,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    if (type === "delete_game") {
      const id = String(payload.id ?? "");
      const { error } = await supabase.from("games").delete().eq("id", id);
      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({ ok: true, message: "Game berhasil dihapus.", link: "/admin/games" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    if (type === "create_skill" || type === "update_skill") {
      let existingSkill: Record<string, unknown> = {};
      if (type === "update_skill") {
        const id = String(payload.id ?? "");
        const { data: found } = await supabase.from("skills").select("*").eq("id", id).maybeSingle();
        if (found) existingSkill = found as Record<string, unknown>;
      }
      const mergedSkill = { ...existingSkill, ...payload };
      const parsed = skillSchema.safeParse({
        name: mergedSkill.name ?? "",
        category: mergedSkill.category ?? "programming_languages",
        proficiency_label: mergedSkill.proficiency_label ?? null,
        description: mergedSkill.description ?? null,
        sort_order: mergedSkill.sort_order ?? 0,
        is_published: mergedSkill.is_published !== false,
      });
      if (!parsed.success) {
        return new Response(
          JSON.stringify({ error: parsed.error.issues[0]?.message ?? "Data skill tidak valid." }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }
      if (type === "create_skill") {
        const { error } = await supabase.from("skills").insert(parsed.data);
        if (error) {
          return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
      } else {
        const id = String(payload.id ?? "");
        const { error } = await supabase.from("skills").update(parsed.data).eq("id", id);
        if (error) {
          return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
      }
      return new Response(
        JSON.stringify({
          ok: true,
          message: `Skill "${parsed.data.name}" berhasil disimpan!`,
          link: "/admin/skills",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    if (type === "delete_skill") {
      const id = String(payload.id ?? "");
      const { error } = await supabase.from("skills").delete().eq("id", id);
      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({ ok: true, message: "Skill berhasil dihapus.", link: "/admin/skills" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    if (type === "create_experience") {
      const parsed = experienceSchema.safeParse({
        position: payload.position ?? "",
        organization: payload.organization ?? "",
        experience_type: payload.experience_type ?? "work",
        description: payload.description ?? "",
        location: payload.location ?? null,
        start_date: payload.start_date ?? "",
        end_date: payload.end_date ?? null,
        is_current: Boolean(payload.is_current),
        publication_status: payload.publication_status ?? "published",
        sort_order: payload.sort_order ?? 0,
      });
      if (!parsed.success) {
        return new Response(
          JSON.stringify({
            error: parsed.error.issues[0]?.message ?? "Data pengalaman tidak valid.",
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }
      const { error } = await supabase.from("experiences").insert(parsed.data);
      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({
          ok: true,
          message: `Pengalaman "${parsed.data.position}" berhasil ditambahkan!`,
          link: "/admin/experience",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    if (type === "delete_experience") {
      const id = String(payload.id ?? "");
      const { error } = await supabase.from("experiences").delete().eq("id", id);
      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({
          ok: true,
          message: "Pengalaman berhasil dihapus.",
          link: "/admin/experience",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    if (type === "create_certificate") {
      const parsed = certificateSchema.safeParse({
        title: payload.title ?? "",
        issuer: payload.issuer ?? "",
        issue_date: payload.issue_date ?? "",
        credential_id: payload.credential_id ?? null,
        credential_url: payload.credential_url ?? null,
        file_url: payload.file_url ?? payload.cover_url ?? null,
        publication_status: payload.publication_status ?? "published",
        sort_order: payload.sort_order ?? 0,
      });
      if (!parsed.success) {
        return new Response(
          JSON.stringify({
            error: parsed.error.issues[0]?.message ?? "Data sertifikat tidak valid.",
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }
      const { error } = await supabase.from("certificates").insert(parsed.data);
      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({
          ok: true,
          message: `Sertifikat "${parsed.data.title}" berhasil ditambahkan!`,
          link: "/admin/certificates",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    if (type === "delete_certificate") {
      const id = String(payload.id ?? "");
      const { error } = await supabase.from("certificates").delete().eq("id", id);
      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({
          ok: true,
          message: "Sertifikat berhasil dihapus.",
          link: "/admin/certificates",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    if (type === "update_profile") {
      const { data: existing } = await supabase.from("profiles").select("*").limit(1).maybeSingle();
      if (!existing) {
        return new Response(JSON.stringify({ error: "Profil belum ada di database." }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        });
      }
      const merged = { ...existing, ...payload };
      const parsed = profileSchema.safeParse(merged);
      if (!parsed.success) {
        return new Response(
          JSON.stringify({ error: parsed.error.issues[0]?.message ?? "Data profil tidak valid." }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }
      const { error } = await supabase.from("profiles").update(parsed.data).eq("id", existing.id);
      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({ ok: true, message: "Profil berhasil diperbarui!", link: "/admin/about" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    if (type === "update_settings") {
      const { data: existingRow } = await supabase
        .from("site_settings")
        .select("setting_value")
        .eq("setting_key", "general")
        .maybeSingle();
      const current = (existingRow?.setting_value as Partial<GeneralSiteSettings>) ?? {};
      const nextSettings: Partial<GeneralSiteSettings> = {
        ...current,
        ...(payload as Partial<GeneralSiteSettings>),
      };
      if (payload.accent_color) {
        nextSettings.accent_color = normalizeHexColor(String(payload.accent_color));
      }
      const { error } = await supabase.from("site_settings").upsert(
        {
          setting_key: "general",
          setting_value: nextSettings,
          is_public: true,
        },
        { onConflict: "setting_key" }
      );
      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({
          ok: true,
          message: "Pengaturan situs berhasil diperbarui!",
          link: "/admin/settings",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    return new Response(JSON.stringify({ error: `Aksi tidak dikenal: ${type}` }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal mengeksekusi aksi.";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
