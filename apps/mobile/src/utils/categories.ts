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
    | "tag"
}

const PALETTE: CategoryVisual[] = [
  {
    color: "#2dd4bf",
    bg: "rgba(45, 212, 191, 0.18)",
    iconName: "utensils",
  },
  {
    color: "#a78bfa",
    bg: "rgba(167, 139, 250, 0.18)",
    iconName: "car",
  },
  {
    color: "#38bdf8",
    bg: "rgba(56, 189, 248, 0.18)",
    iconName: "zap",
  },
  {
    color: "#f472b6",
    bg: "rgba(244, 114, 182, 0.18)",
    iconName: "shopping-bag",
  },
  {
    color: "#fbbf24",
    bg: "rgba(251, 191, 36, 0.18)",
    iconName: "home",
  },
  {
    color: "#fb7185",
    bg: "rgba(251, 113, 133, 0.18)",
    iconName: "heart-pulse",
  },
  {
    color: "#34d399",
    bg: "rgba(52, 211, 153, 0.18)",
    iconName: "plane",
  },
  {
    color: "#818cf8",
    bg: "rgba(129, 140, 248, 0.18)",
    iconName: "gamepad-2",
  },
]

export function getCategoryVisual(
  name: string,
  type: "income" | "expense" = "expense",
  indexHint = 0
): CategoryVisual {
  if (type === "income") {
    return {
      color: "#6ee7b7",
      bg: "rgba(16, 185, 129, 0.20)",
      iconName: "wallet",
    }
  }

  const lower = name.toLowerCase()
  if (
    lower.includes("food") ||
    lower.includes("din") ||
    lower.includes("grocer") ||
    lower.includes("coffee")
  ) {
    return { ...PALETTE[0], iconName: "utensils" }
  }
  if (
    lower.includes("transport") ||
    lower.includes("travel") ||
    lower.includes("cab") ||
    lower.includes("fuel") ||
    lower.includes("commute")
  ) {
    return { ...PALETTE[1], iconName: "car" }
  }
  if (
    lower.includes("bill") ||
    lower.includes("util") ||
    lower.includes("internet") ||
    lower.includes("electric") ||
    lower.includes("subscrip")
  ) {
    return { ...PALETTE[2], iconName: "zap" }
  }
  if (lower.includes("shop") || lower.includes("cloth")) {
    return { ...PALETTE[3], iconName: "shopping-bag" }
  }
  if (
    lower.includes("rent") ||
    lower.includes("hous") ||
    lower.includes("home")
  ) {
    return { ...PALETTE[4], iconName: "home" }
  }
  if (
    lower.includes("health") ||
    lower.includes("med") ||
    lower.includes("fit")
  ) {
    return { ...PALETTE[5], iconName: "heart-pulse" }
  }
  if (
    lower.includes("flight") ||
    lower.includes("trip") ||
    lower.includes("vacat")
  ) {
    return { ...PALETTE[6], iconName: "plane" }
  }
  if (
    lower.includes("educ") ||
    lower.includes("book") ||
    lower.includes("course")
  ) {
    return { ...PALETTE[7], iconName: "graduation-cap" }
  }
  if (
    lower.includes("entertain") ||
    lower.includes("game") ||
    lower.includes("movie")
  ) {
    return { ...PALETTE[7], iconName: "gamepad-2" }
  }

  let hash = indexHint
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % PALETTE.length
  }
  const base = PALETTE[Math.abs(hash) % PALETTE.length]
  return { ...base, iconName: "tag" }
}
