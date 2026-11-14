export interface ThemeColorPreset {
  id: string;
  name: string;
  accent: string;
}

export const THEME_COLOR_PRESETS: ThemeColorPreset[] = [
  { id: "lime", name: "Lime Editorial", accent: "#B9F05A" },
  { id: "emerald", name: "Emerald Mint", accent: "#10B981" },
  { id: "cobalt", name: "Cobalt Blue", accent: "#3B82F6" },
  { id: "amber", name: "Amber Gold", accent: "#F59E0B" },
  { id: "coral", name: "Coral Rose", accent: "#F43F5E" },
  { id: "violet", name: "Violet Pulse", accent: "#8B5CF6" },
];

export const DEFAULT_ACCENT_COLOR = "#B9F05A";

export function normalizeHexColor(input?: string | null): string {
  if (!input) return DEFAULT_ACCENT_COLOR;
  const trimmed = input.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed.toUpperCase() : DEFAULT_ACCENT_COLOR;
}

export function getContrastForeground(hex: string): string {
  const safe = normalizeHexColor(hex);
  const r = parseInt(safe.slice(1, 3), 16) / 255;
  const g = parseInt(safe.slice(3, 5), 16) / 255;
  const b = parseInt(safe.slice(5, 7), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.55 ? "#171717" : "#FFFFFF";
}
