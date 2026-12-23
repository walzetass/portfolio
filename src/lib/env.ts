export function getEnv(key: string): string | undefined {
  const viteEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const raw = viteEnv?.[key] ?? process.env[key];
  return typeof raw === "string" ? raw.trim() : raw;
}
