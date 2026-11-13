import { NextResponse, type NextRequest } from "next/server";
import { contactFormSchema } from "@/lib/validations/schemas";
import { checkContactRateLimit } from "@/lib/security/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";

function extractClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "127.0.0.1";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = contactFormSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // Honeypot check (website field must be empty)
    if (parsed.data.website && parsed.data.website.length > 0) {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    const clientIp = extractClientIp(request);
    const rate = await checkContactRateLimit(clientIp, 5, 3600);

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: "Too many requests. Please try again later.",
          resetAt: rate.resetAt,
        },
        { status: 429 }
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
      return NextResponse.json(
        { error: "Unable to save message right now." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { ok: true, remaining: rate.remaining },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
