export type ThemeKey = "teal-violet" | "aurora-emerald" | "warm-slate"

export interface LiquidTheme {
  key: ThemeKey
  label: string
  bgBase: string
  bgGradient: [string, string]
  accentGradient: [string, string]
  swatchColors: [string, string]
}

export const LIQUID_THEMES: Record<ThemeKey, LiquidTheme> = {
  "teal-violet": {
    key: "teal-violet",
    label: "Teal & Violet",
    bgBase: "#071019",
    bgGradient: ["#0d1926", "#060d15"],
    accentGradient: ["rgba(45, 212, 191, 0.92)", "rgba(139, 92, 246, 0.92)"],
    swatchColors: ["#14b8a6", "#7c3aed"],
  },
  "aurora-emerald": {
    key: "aurora-emerald",
    label: "Aurora Mint",
    bgBase: "#061312",
    bgGradient: ["#0b1c1b", "#050e0e"],
    accentGradient: ["rgba(52, 211, 153, 0.92)", "rgba(34, 211, 238, 0.90)"],
    swatchColors: ["#10b981", "#06b6d4"],
  },
  "warm-slate": {
    key: "warm-slate",
    label: "Warm Slate",
    bgBase: "#0f172a",
    bgGradient: ["#172236", "#0b1120"],
    accentGradient: ["rgba(148, 163, 184, 0.88)", "rgba(167, 139, 250, 0.92)"],
    swatchColors: ["#64748b", "#8b5cf6"],
  },
}

export const GLASS_TOKENS = {
  textPrimary: "#f8fafc",
  textSecondary: "rgba(241, 245, 249, 0.74)",
  textMuted: "rgba(226, 232, 240, 0.56)",
  border: "rgba(255, 255, 255, 0.18)",
  borderSoft: "rgba(255, 255, 255, 0.12)",
  borderStrong: "rgba(255, 255, 255, 0.30)",
  surfaceGradient: [
    "rgba(255, 255, 255, 0.11)",
    "rgba(255, 255, 255, 0.04)",
  ] as const,
  surfaceStrongGradient: [
    "rgba(255, 255, 255, 0.16)",
    "rgba(255, 255, 255, 0.06)",
  ] as const,
  drawerGradient: ["#1b263b", "#0f172a"] as const,
  mint: "#6ee7b7",
  mintBg: "rgba(16, 185, 129, 0.18)",
  mintBorder: "rgba(110, 231, 183, 0.34)",
  coral: "#fda4af",
  coralBg: "rgba(244, 63, 94, 0.18)",
  coralBorder: "rgba(253, 164, 175, 0.34)",
}
