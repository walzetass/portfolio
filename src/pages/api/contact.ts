import type { APIRoute } from "astro";
import { contactFormSchema } from "@/lib/validations/schemas";
import { checkContactRateLimit } from "@/lib/security/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { getEnv } from "@/lib/env";

async function notifyContactWebhook(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const webhookUrl = getEnv("CONTACT_WEBHOOK_URL");
  const tgToken = getEnv("TELEGRAM_BOT_TOKEN");
  const tgChatId = getEnv("TELEGRAM_CHAT_ID");
  const tasks: Promise<unknown>[] = [];

  if (webhookUrl) {
    const isDiscord = webhookUrl.includes("discord.com/api/webhooks");
    const body = isDiscord
      ? {
          content: `**New Portfolio Message** from **${payload.name}** (${payload.email})`,
          embeds: [
            {
              title: payload.subject.slice(0, 200),
              description: payload.message.slice(0, 1500),
              color: 0xb9f05a,
              timestamp: new Date().toISOString(),
            },
          ],
        }
      : {
          event: "contact_message",
          ...payload,
          received_at: new Date().toISOString(),
        };

    tasks.push(
      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(4000),
      }).catch((err) => {
        console.error("[contact] Webhook notification failed:", err);
      })
    );
  }

  if (tgToken && tgChatId) {
    const text = [
      `New Portfolio Contact`,
      `From: ${payload.name} <${payload.email}>`,
      `Subject: ${payload.subject}`,
      ``,
      payload.message.slice(0, 1500),
    ].join("\n");

    tasks.push(
      fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: tgChatId,
          text,
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(4000),
      }).catch((err) => {
        console.error("[contact] Telegram notification failed:", err);
      })
    );
  }

  if (tasks.length > 0) {
    await Promise.allSettled(tasks);
  }
}

function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const parsed = contactFormSchema.safeParse(body);

    if (!parsed.success) {
      return new Response(
        JSON.stringify({
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    if (parsed.data.website && parsed.data.website.length > 0) {
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const clientIp = extractClientIp(request);
    const rate = await checkContactRateLimit(clientIp, 5, 3600);

    if (!rate.allowed) {
      return new Response(
        JSON.stringify({ error: "Too many requests. Please try again later." }),
        { status: 429, headers: { "Content-Type": "application/json" } }
      );
    }

    const admin = createAdminClient();
    const { error: insertError } = await admin.from("contact_messages").insert({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });

    if (insertError) {
      console.error("[contact] Failed to insert message:", insertError.message);
      return new Response(JSON.stringify({ error: "Unable to save message right now." }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    await notifyContactWebhook({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });

    return new Response(JSON.stringify({ ok: true, remaining: rate.remaining }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request payload." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
};
