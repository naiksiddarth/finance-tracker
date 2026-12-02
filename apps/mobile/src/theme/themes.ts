export type ThemeKey = "dark" | "light"

export interface AppTheme {
  key: ThemeKey
  label: string
  isDark: boolean
  statusBarStyle: "light" | "dark"
  bgBase: string
  surface: string
  surfaceStrong: string
  surfaceSubtle: string
  modalSurface: string
  modalBackdrop: string
  border: string
  borderStrong: string
  textPrimary: string
  textSecondary: string
  textMuted: string
  placeholder: string
  primaryBg: string
  primaryText: string
  segmentTrackBg: string
  segmentThumbBg: string
  segmentActiveText: string
  segmentInactiveText: string
  positive: string
  positiveBg: string
  positiveBorder: string
  negative: string
  negativeBg: string
  negativeBorder: string
  toastBg: string
  toastText: string
  spinnerColor: string
}

export const APP_THEMES: Record<ThemeKey, AppTheme> = {
  dark: {
    key: "dark",
    label: "Dark",
    isDark: true,
    statusBarStyle: "light",
    bgBase: "#000000",
    surface: "#0F0F11",
    surfaceStrong: "#18181B",
    surfaceSubtle: "#18181B",
    modalSurface: "#121215",
    modalBackdrop: "rgba(0, 0, 0, 0.82)",
    border: "#27272A",
    borderStrong: "#52525B",
    textPrimary: "#FFFFFF",
    textSecondary: "#E4E4E7",
    textMuted: "#A1A1AA",
    placeholder: "#71717A",
    primaryBg: "#FFFFFF",
    primaryText: "#000000",
    segmentTrackBg: "#18181B",
    segmentThumbBg: "#FFFFFF",
    segmentActiveText: "#000000",
    segmentInactiveText: "#A1A1AA",
    positive: "#4ADE80",
    positiveBg: "rgba(74, 222, 128, 0.14)",
    positiveBorder: "rgba(74, 222, 128, 0.36)",
    negative: "#F87171",
    negativeBg: "rgba(248, 113, 113, 0.14)",
    negativeBorder: "rgba(248, 113, 113, 0.36)",
    toastBg: "#FFFFFF",
    toastText: "#000000",
    spinnerColor: "#FFFFFF",
  },
  light: {
    key: "light",
    label: "Light",
    isDark: false,
    statusBarStyle: "dark",
    bgBase: "#F4F4F5",
    surface: "#FFFFFF",
    surfaceStrong: "#FFFFFF",
    surfaceSubtle: "#F4F4F5",
    modalSurface: "#FFFFFF",
    modalBackdrop: "rgba(0, 0, 0, 0.52)",
    border: "#D4D4D8",
    borderStrong: "#18181B",
    textPrimary: "#000000",
    textSecondary: "#18181B",
    textMuted: "#52525B",
    placeholder: "#71717A",
    primaryBg: "#000000",
    primaryText: "#FFFFFF",
    segmentTrackBg: "#E4E4E7",
    segmentThumbBg: "#000000",
    segmentActiveText: "#FFFFFF",
    segmentInactiveText: "#3F3F46",
    positive: "#15803D",
    positiveBg: "#DCFCE7",
    positiveBorder: "#86EFAC",
    negative: "#B91C1C",
    negativeBg: "#FEE2E2",
    negativeBorder: "#FCA5A5",
    toastBg: "#000000",
    toastText: "#FFFFFF",
    spinnerColor: "#000000",
  },
}
