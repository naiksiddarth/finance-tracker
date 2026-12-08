import type { CategoryType } from "@finance-tracker/shared/constants/category"

export interface CategoryVisual {
  color: string
  bg: string
  iconName:
    | "utensils"
    | "car"
    | "zap"
    | "shopping-bag"
    | "heart-pulse"
    | "home"
    | "gamepad-2"
    | "plane"
    | "graduation-cap"
    | "wallet"
    | "arrow-left-right"
    | "tag"
}

const DARK_PALETTE: CategoryVisual[] = [
  { color: "#2DD4BF", bg: "rgba(45, 212, 191, 0.16)", iconName: "utensils" },
  { color: "#A78BFA", bg: "rgba(167, 139, 250, 0.16)", iconName: "car" },
  { color: "#38BDF8", bg: "rgba(56, 189, 248, 0.16)", iconName: "zap" },
  {
    color: "#F472B6",
    bg: "rgba(244, 114, 182, 0.16)",
    iconName: "shopping-bag",
  },
  { color: "#FBBF24", bg: "rgba(251, 191, 36, 0.16)", iconName: "home" },
  {
    color: "#FB7185",
    bg: "rgba(251, 113, 133, 0.16)",
    iconName: "heart-pulse",
  },
  { color: "#34D399", bg: "rgba(52, 211, 153, 0.16)", iconName: "plane" },
  { color: "#818CF8", bg: "rgba(129, 140, 248, 0.16)", iconName: "gamepad-2" },
]

const LIGHT_PALETTE: CategoryVisual[] = [
  { color: "#0F766E", bg: "#CCFBF1", iconName: "utensils" },
  { color: "#6D28D9", bg: "#EDE9FE", iconName: "car" },
  { color: "#0369A1", bg: "#E0F2FE", iconName: "zap" },
  { color: "#BE185D", bg: "#FCE7F3", iconName: "shopping-bag" },
  { color: "#B45309", bg: "#FEF3C7", iconName: "home" },
  { color: "#BE123C", bg: "#FFE4E6", iconName: "heart-pulse" },
  { color: "#047857", bg: "#D1FAE5", iconName: "plane" },
  { color: "#4338CA", bg: "#E0E7FF", iconName: "gamepad-2" },
]

export function getCategoryVisual(
  name: string,
  type: CategoryType = "expense",
  indexHint = 0,
  isDark = true
): CategoryVisual {
  const palette = isDark ? DARK_PALETTE : LIGHT_PALETTE

  if (type === "income") {
    return isDark
      ? {
          color: "#4ADE80",
          bg: "rgba(74, 222, 128, 0.16)",
          iconName: "wallet",
        }
      : {
          color: "#15803D",
          bg: "#DCFCE7",
          iconName: "wallet",
        }
  }

  if (type === "transfer") {
    return isDark
      ? {
          color: "#38BDF8",
          bg: "rgba(56, 189, 248, 0.16)",
          iconName: "arrow-left-right",
        }
      : {
          color: "#0369A1",
          bg: "#E0F2FE",
          iconName: "arrow-left-right",
        }
  }

  const lower = name.toLowerCase()
  if (
    lower.includes("food") ||
    lower.includes("din") ||
    lower.includes("grocer") ||
    lower.includes("coffee")
  ) {
    return { ...palette[0], iconName: "utensils" }
  }
  if (
    lower.includes("transport") ||
    lower.includes("travel") ||
    lower.includes("cab") ||
    lower.includes("fuel") ||
    lower.includes("commute")
  ) {
    return { ...palette[1], iconName: "car" }
  }
  if (
    lower.includes("bill") ||
    lower.includes("util") ||
    lower.includes("internet") ||
    lower.includes("electric") ||
    lower.includes("subscrip")
  ) {
    return { ...palette[2], iconName: "zap" }
  }
  if (lower.includes("shop") || lower.includes("cloth")) {
    return { ...palette[3], iconName: "shopping-bag" }
  }
  if (
    lower.includes("rent") ||
    lower.includes("hous") ||
    lower.includes("home")
  ) {
    return { ...palette[4], iconName: "home" }
  }
  if (
    lower.includes("health") ||
    lower.includes("med") ||
    lower.includes("fit")
  ) {
    return { ...palette[5], iconName: "heart-pulse" }
  }
  if (
    lower.includes("flight") ||
    lower.includes("trip") ||
    lower.includes("vacat")
  ) {
    return { ...palette[6], iconName: "plane" }
  }
  if (
    lower.includes("educ") ||
    lower.includes("book") ||
    lower.includes("course")
  ) {
    return { ...palette[7], iconName: "graduation-cap" }
  }
  if (
    lower.includes("entertain") ||
    lower.includes("game") ||
    lower.includes("movie")
  ) {
    return { ...palette[7], iconName: "gamepad-2" }
  }

  let hash = indexHint
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % palette.length
  }
  const base = palette[Math.abs(hash) % palette.length]
  return { ...base, iconName: "tag" }
}
