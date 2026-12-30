import type { APIRoute } from "astro";
import { getAdminUser } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getEnv } from "@/lib/env";

interface ChatMessageInput {
  role: "user" | "assistant";
  text: string;
  imageUrl?: string | null;
  imageBase64?: string | null;
  imageMimeType?: string | null;
}

export const POST: APIRoute = async ({ request, cookies }) => {
  const admin = await getAdminUser(cookies, request);
  if (!admin) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const apiKey = getEnv("GEMINI_API_KEY")?.trim();
  if (!apiKey) {
    return new Response(
      JSON.stringify({
        error:
          "GEMINI_API_KEY belum dipasang. Tambahkan GEMINI_API_KEY di .env.local (lokal) atau Vercel Environment Variables.",
      }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const body = (await request.json()) as { messages?: ChatMessageInput[] };
    const messages = Array.isArray(body.messages) ? body.messages.slice(-14) : [];
    if (messages.length === 0) {
      return new Response(JSON.stringify({ error: "Pesan tidak boleh kosong." }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Load lightweight live portfolio context (minimal columns for fast Vercel execution)
    const sb = createAdminClient();
    const [projectsRes, gamesRes, skillsRes, experiencesRes, certsRes, techRes, profileRes, settingsRes] =
      await Promise.all([
        sb.from("projects").select("id, title, slug, category, publication_status").limit(30),
        sb.from("games").select("id, title, slug, genre, publication_status").limit(30),
        sb.from("skills").select("id, name, category, proficiency_label, is_published").limit(50),
        sb.from("experiences").select("id, position, organization, experience_type").limit(20),
        sb.from("certificates").select("id, title, issuer").limit(20),
        sb.from("technologies").select("name").limit(60),
        sb.from("profiles").select("id, full_name, professional_title, location, availability_status, short_bio").limit(1).maybeSingle(),
        sb.from("site_settings").select("setting_value").eq("setting_key", "general").maybeSingle(),
      ]);

    const settingsVal = (settingsRes.data?.setting_value ?? null) as Record<string, unknown> | null;
    const contextSummary = {
      profile: profileRes.data ?? null,
      settings: settingsVal
        ? {
            site_name: settingsVal.site_name,
            accent_color: settingsVal.accent_color,
            whatsapp_number: settingsVal.whatsapp_number,
            default_theme: settingsVal.default_theme,
          }
        : null,
      projects: projectsRes.data ?? [],
      games: gamesRes.data ?? [],
      skills: skillsRes.data ?? [],
      experiences: experiencesRes.data ?? [],
      certificates: certsRes.data ?? [],
      existing_technologies: (techRes.data ?? []).map((t) => t.name),
    };

    const systemInstruction = `Kamu adalah AI CMS Assistant resmi untuk Admin Dashboard portofolio developer milik M. Ihwal Maulana.
Tugasmu adalah membantu owner mengelola seluruh konten website (tambah, ubah, hapus, dan audit konten).

ATURAN WAJIB:
1. Jawab selalu dalam Bahasa Indonesia yang santai, jelas, ringkas, dan profesional.
2. JIKA user ingin membuat/mengubah Project atau Game hanya dengan mengirim screenshot + judul (atau info yang belum lengkap):
   - Analisa screenshot dengan cermat (tampilan web/dashboard, mobile/Android, atau game).
   - JANGAN langsung menghasilkan proposed_action jika detail penting masih belum jelas!
   - Tanyakan dulu secara singkat dan terarah, DAN WAJIB isi "quick_options" yang lengkap & ramai (minimal 4–5 grup pilihan) agar admin tinggal klik checkbox tanpa perlu mengetik panjang!
   - Struktur quick_options yang WAJIB disertakan saat klarifikasi project/game:
     * { "id": "architecture", "label": "Jenis / Arsitektur Project", "multiple": false, "options": ["Fullstack", "Frontend Only", "Backend / API", "Android Mobile", "Cross-Platform Mobile", "Desktop App", "Web Game", "AI / Automation"] }
     * { "id": "platform", "label": "Target Platform", "multiple": true, "options": ["Web Browser", "Android", "iOS", "Desktop", "CLI / Server"] }
     * { "id": "tech", "label": "Teknologi / Tech Stack", "multiple": true, "options": ["Next.js", "Astro", "React", "Vue", "TypeScript", "JavaScript", "Tailwind CSS", "Node.js", "Laravel", "PHP", "Python", "Supabase", "PostgreSQL", "MySQL", "Firebase", "Flutter", "Kotlin", "Three.js"] }
     * { "id": "status", "label": "Status Pengerjaan & Publikasi", "multiple": false, "options": ["Completed & Published", "In Progress & Published", "Maintained & Published", "Simpan sebagai Draft"] }
     * { "id": "featured", "label": "Prioritaskan di Kartu Bawah Banner Beranda?", "multiple": false, "options": ["Ya, Jadikan Featured (Unggulan)", "Tidak, Tampil di Banner Saja"] }
   - Sesuaikan dan lengkapi daftar "options" dengan apa yang terlihat di screenshot serta existing_technologies.
   - Set proposed_action = null saat masih bertanya klarifikasi.
3. JIKA info sudah cukup (atau user menjawab pertanyaanmu, atau memberi perintah lengkap seperti "tambah skill X", "ubah warna tema jadi biru", "hapus skill Y"):
   - Buat proposed_action yang terstruktur rapi, dan set quick_options = null!
   - Jika ada URL gambar (imageUrl) yang diunggah user di percakapan, gunakan URL tersebut sebagai cover_url!
   - PENTING — KONEKSI TAMPILAN BERANDA:
     * Semua project dengan publication_status = "published" otomatis tampil di Banner Auto-Slide Beranda.
     * Project dengan is_featured = true otomatis mendapat badge "Unggulan / Flagship", diputar di urutan awal banner, dan ditampilkan di grid kartu bawah banner.
     * Gunakan sort_order (angka, makin kecil makin awal; misal 0 atau 1 untuk urutan pertama) bila admin meminta mengatur urutan tampil proyek di banner beranda.
   - Untuk project/game: buat title, title_id, slug (huruf kecil & tanda hubung), short_description (min 15 karakter), short_description_id, description (Markdown lengkap minimal 40 karakter berisi ringkasan, masalah, solusi, dan fitur utama), description_id, category (misal "Fullstack Web", "Android Mobile", "Desktop App", "Frontend Web"), project_status ("completed"|"in_progress"|"maintained"|"archived"), publication_status ("published"|"draft"), is_featured (boolean), sort_order (number, default 0), technology_names (array string), github_url, demo_url.
   - Untuk delete_*: set danger = true dan sertakan id item yang tepat dari KONTEKS DATA SAAT INI.
4. Kembalikan output HANYA dalam JSON valid sesuai format:
{
  "reply": "pesan singkat untuk admin",
  "quick_options": null | [
    {
      "id": "tech",
      "label": "Label Grup Pilihan",
      "multiple": true,
      "options": ["Opsi 1", "Opsi 2"]
    }
  ],
  "proposed_action": null | {
    "type": "create_project" | "update_project" | "delete_project" | "create_game" | "update_game" | "delete_game" | "create_skill" | "update_skill" | "delete_skill" | "create_experience" | "delete_experience" | "create_certificate" | "delete_certificate" | "update_profile" | "update_settings",
    "summary": "ringkasan 1 kalimat aksi yang akan dijalankan",
    "danger": false,
    "payload": { ... }
  }
}

KONTEKS DATA WEBSITE SAAT INI:
${JSON.stringify(contextSummary)}

REFERENSI SKEMA PAYLOAD:
- create_project / update_project (update wajib sertakan "id"): { id?, title, title_id?, slug, short_description, short_description_id?, description, description_id?, cover_url?, category, project_status: "completed"|"in_progress"|"maintained"|"archived", github_url?, demo_url?, is_featured?, sort_order?, publication_status: "published"|"draft"|"archived", technology_names?: string[] }
- delete_project: { id, title }
- create_game / update_game (update wajib sertakan "id"): { id?, title, title_id?, slug, description, description_id?, genre, cover_url?, game_status: "playable"|"released"|"in_development"|"prototype"|"archived", game_type: "web"|"desktop"|"mobile"|"hybrid", external_play_url?, repository_url?, is_featured?, publication_status: "published"|"draft"|"archived", technology_names?: string[] }
- delete_game: { id, title }
- create_skill / update_skill (update wajib sertakan "id"): { id?, name, category: "programming_languages"|"frontend_development"|"backend_development"|"database"|"mobile_development"|"ai_automation"|"tools_infrastructure", proficiency_label?, description?, is_published: true|false }
- delete_skill: { id, name }
- create_experience: { position, organization, experience_type: "work"|"internship"|"organization"|"leadership"|"volunteer", description, location?, start_date: "YYYY-MM-DD", end_date?: "YYYY-MM-DD"|null, is_current?: boolean, publication_status: "published"|"draft" }
- delete_experience: { id, position }
- create_certificate: { title, issuer, issue_date: "YYYY-MM-DD", credential_id?, credential_url?, file_url?, publication_status: "published"|"draft" }
- delete_certificate: { id, title }
- update_profile: { full_name?, professional_title?, professional_title_id?, short_bio?, short_bio_id?, biography?, biography_id?, location?, availability_status?, availability_status_id? }
- update_settings: { site_name?, accent_color?, whatsapp_number?, whatsapp_message?, default_theme?, default_seo_title?, default_seo_description?, footer_text? }`;

    const contents = messages.map((m) => {
      const parts: Record<string, unknown>[] = [];
      let textPart = m.text || "";
      if (m.imageUrl) {
        textPart += `\n[Screenshot terunggah, cover_url tersedia: ${m.imageUrl}]`;
      }
      if (textPart.trim()) {
        parts.push({ text: textPart.trim() });
      }
      if (m.imageBase64 && m.imageMimeType) {
        parts.push({
          inlineData: {
            mimeType: m.imageMimeType,
            data: m.imageBase64,
          },
        });
      }
      return {
        role: m.role === "assistant" ? "model" : "user",
        parts,
      };
    });

    const models = [
      "gemini-3.1-flash-lite",
      "gemini-3-flash-preview",
      "gemini-flash-latest",
    ];

    let geminiJson: {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
      error?: { code?: number; message?: string };
    } | null = null;
    let lastErrorMsg = "Gagal memanggil Gemini API.";

    for (const model of models) {
      try {
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: AbortSignal.timeout(7500),
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemInstruction }] },
              contents,
              generationConfig: {
                temperature: 0.4,
                responseMimeType: "application/json",
              },
            }),
          }
        );

        const json = await geminiRes.json();
        if (geminiRes.ok) {
          geminiJson = json;
          break;
        }

        lastErrorMsg = json?.error?.message || `Gemini error (${geminiRes.status})`;
        if (geminiRes.status !== 404 && geminiRes.status !== 503) {
          return new Response(JSON.stringify({ error: lastErrorMsg }), {
            status: 502,
            headers: { "Content-Type": "application/json" },
          });
        }
      } catch (fetchErr) {
        lastErrorMsg =
          fetchErr instanceof Error ? fetchErr.message : "Timeout menghubungi Gemini API.";
      }
    }

    if (!geminiJson) {
      return new Response(JSON.stringify({ error: lastErrorMsg }), {
        status: 502,
        headers: { "Content-Type": "application/json" },
      });
    }

    const rawText = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    let parsed: { reply: string; proposed_action?: unknown } = {
      reply: rawText || "Maaf, saya tidak menerima respons yang valid.",
      proposed_action: null,
    };

    try {
      parsed = JSON.parse(rawText);
    } catch {
      // If Gemini returned markdown-fenced JSON, extract it
      const match = rawText.match(/\{[\s\S]*\}/);
      if (match) {
        try {
          parsed = JSON.parse(match[0]);
        } catch {
          // keep fallback
        }
      }
    }

    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
