import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { getEnv } from "@/lib/env";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: string;
}

/**
 * Computes an HMAC-SHA256 hash of a client identifier (e.g. IP address)
 * using a server-side secret so raw IP addresses are never stored in PostgreSQL.
 */
export function hashClientIdentifier(identifier: string, secret?: string): string {
  const resolvedSecret =
    secret ?? getEnv("RATE_LIMIT_SECRET") ?? getEnv("SUPABASE_SERVICE_ROLE_KEY");

  if (!resolvedSecret) {
    throw new Error("RATE_LIMIT_SECRET is not configured on the server.");
  }

  return crypto
    .createHmac("sha256", resolvedSecret)
    .update(identifier.trim().toLowerCase())
    .digest("hex");
}

/**
 * Atomically checks and increments contact form rate limit in PostgreSQL.
 */
export async function checkContactRateLimit(
  clientIp: string,
  maxAttempts = 5,
  windowSeconds = 3600
): Promise<RateLimitResult> {
  const identifierHash = hashClientIdentifier(clientIp);
  const admin = createAdminClient();

  const { data, error } = await admin.rpc("check_contact_rate_limit", {
    p_identifier_hash: identifierHash,
    p_max_attempts: maxAttempts,
    p_window_seconds: windowSeconds,
  });

  if (error || !data || !Array.isArray(data) || data.length === 0) {
    throw new Error(`Rate limit check failed: ${error?.message ?? "No data returned"}`);
  }

  const row = data[0] as { allowed: boolean; remaining: number; reset_at: string };
  return {
    allowed: row.allowed,
    remaining: row.remaining,
    resetAt: row.reset_at,
  };
}
