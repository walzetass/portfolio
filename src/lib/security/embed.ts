import type { EmbedProvider } from "@/types/database";

export const ALLOWED_EMBED_HOSTS: Record<
  EmbedProvider,
  { exact: string[]; wildcardSuffixes: string[] }
> = {
  "itch.io": {
    exact: ["itch.io"],
    wildcardSuffixes: [".itch.io"],
  },
  "play.unity.com": {
    exact: ["play.unity.com"],
    wildcardSuffixes: [],
  },
  "codepen.io": {
    exact: ["codepen.io"],
    wildcardSuffixes: [],
  },
};

export const ALLOWED_SANDBOX_PERMISSIONS = [
  "allow-scripts",
  "allow-same-origin",
  "allow-pointer-lock",
  "allow-forms",
] as const;

export type AllowedSandboxPermission = (typeof ALLOWED_SANDBOX_PERMISSIONS)[number];

export const DEFAULT_SANDBOX_PERMISSIONS: AllowedSandboxPermission[] = [
  "allow-scripts",
  "allow-same-origin",
];

/**
 * Validates that an embed URL uses HTTPS and matches an allowed host/subdomain.
 * Rejects javascript:, data:, http:, IP literals, and unlisted domains.
 */
export function validateEmbedUrl(
  rawUrl: string,
  provider?: EmbedProvider | null
): { valid: boolean; provider: EmbedProvider | null; reason?: string } {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { valid: false, provider: null, reason: "Invalid URL format" };
  }

  if (parsed.protocol !== "https:") {
    return { valid: false, provider: null, reason: "Only HTTPS embed URLs are allowed" };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, provider: null, reason: "Credentials in URL are not allowed" };
  }

  const hostname = parsed.hostname.toLowerCase();

  const providersToCheck: EmbedProvider[] = provider
    ? [provider]
    : (Object.keys(ALLOWED_EMBED_HOSTS) as EmbedProvider[]);

  for (const key of providersToCheck) {
    const rule = ALLOWED_EMBED_HOSTS[key];
    if (rule.exact.includes(hostname)) {
      return { valid: true, provider: key };
    }
    if (
      rule.wildcardSuffixes.some(
        (suffix) => hostname.endsWith(suffix) && hostname.length > suffix.length
      )
    ) {
      return { valid: true, provider: key };
    }
  }

  return {
    valid: false,
    provider: null,
    reason: `Host "${hostname}" is not in the Games Lab embed allowlist`,
  };
}

/**
 * Filters requested sandbox permissions down to the predefined minimal allowlist.
 */
export function sanitizeSandboxPermissions(
  permissions?: string[] | null
): AllowedSandboxPermission[] {
  if (!permissions || permissions.length === 0) {
    return [...DEFAULT_SANDBOX_PERMISSIONS];
  }
  const allowedSet = new Set<string>(ALLOWED_SANDBOX_PERMISSIONS);
  const filtered = permissions.filter((perm): perm is AllowedSandboxPermission =>
    allowedSet.has(perm)
  );
  return filtered.length > 0 ? filtered : [...DEFAULT_SANDBOX_PERMISSIONS];
}
