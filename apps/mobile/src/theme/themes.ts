export type ThemeKey = "teal-violet" | "aurora-emerald" | "warm-slate"

export interface LiquidTheme {
  key: ThemeKey
  label: string
  bgBase: string
  bgGradient: [string, string]
  blobs: [string, string, string, string]
  accentGradient: [string, string]
  swatchColors: [string, string]
}

export const LIQUID_THEMES: Record<ThemeKey, LiquidTheme> = {
  "teal-violet": {
    key: "teal-violet",
    label: "Teal & Violet",
    bgBase: "#071019",
    bgGradient: ["#0f172a", "#071019"],
    blobs: [
      "rgba(20, 184, 166, 0.46)",
      "rgba(124, 58, 237, 0.44)",
      "rgba(56, 189, 248, 0.30)",
      "rgba(15, 118, 110, 0.36)",
    ],
    accentGradient: ["rgba(45, 212, 191, 0.92)", "rgba(139, 92, 246, 0.92)"],
    swatchColors: ["#14b8a6", "#7c3aed"],
  },
  "aurora-emerald": {
    key: "aurora-emerald",
    label: "Aurora Mint",
    bgBase: "#061312",
    bgGradient: ["#0b1e1d", "#061312"],
    blobs: [
      "rgba(16, 185, 129, 0.48)",
      "rgba(6, 182, 212, 0.40)",
      "rgba(167, 243, 208, 0.22)",
      "rgba(59, 130, 246, 0.30)",
    ],
    accentGradient: ["rgba(52, 211, 153, 0.92)", "rgba(34, 211, 238, 0.90)"],
    swatchColors: ["#10b981", "#06b6d4"],
  },
  "warm-slate": {
    key: "warm-slate",
    label: "Warm Slate",
    bgBase: "#0f172a",
    bgGradient: ["#18233a", "#0f172a"],
    blobs: [
      "rgba(100, 116, 139, 0.44)",
      "rgba(139, 92, 246, 0.38)",
      "rgba(245, 158, 11, 0.22)",
      "rgba(20, 184, 166, 0.28)",
    ],
    accentGradient: ["rgba(148, 163, 184, 0.88)", "rgba(167, 139, 250, 0.92)"],
    swatchColors: ["#64748b", "#8b5cf6"],
  },
}

export const GLASS_TOKENS = {
  textPrimary: "#f8fafc",
  textSecondary: "rgba(241, 245, 249, 0.74)",
  textMuted: "rgba(226, 232, 240, 0.56)",
  border: "rgba(255, 255, 255, 0.20)",
  borderSoft: "rgba(255, 255, 255, 0.13)",
  borderStrong: "rgba(255, 255, 255, 0.34)",
  surfaceGradient: [
    "rgba(255, 255, 255, 0.14)",
    "rgba(255, 255, 255, 0.05)",
  ] as const,
  surfaceStrongGradient: [
    "rgba(255, 255, 255, 0.21)",
    "rgba(255, 255, 255, 0.08)",
  ] as const,
  drawerGradient: ["rgba(30, 41, 59, 0.92)", "rgba(15, 23, 42, 0.96)"] as const,
  mint: "#6ee7b7",
  mintBg: "rgba(16, 185, 129, 0.18)",
  mintBorder: "rgba(110, 231, 183, 0.34)",
  coral: "#fda4af",
  coralBg: "rgba(244, 63, 94, 0.18)",
  coralBorder: "rgba(253, 164, 175, 0.34)",
}
