import React from "react"
import {
  ArrowLeftRight,
  Car,
  Gamepad2,
  GraduationCap,
  HeartPulse,
  Home,
  Plane,
  ShoppingBag,
  Tag,
  Utensils,
  Wallet,
  Zap,
} from "lucide-react-native"
import type { CategoryVisual } from "@/utils/categories"

interface CategoryIconProps {
  iconName: CategoryVisual["iconName"]
  color: string
  size?: number
}

export function CategoryIcon({
  iconName,
  color,
  size = 18,
}: CategoryIconProps) {
  switch (iconName) {
    case "utensils":
      return <Utensils size={size} color={color} />
    case "car":
      return <Car size={size} color={color} />
    case "zap":
      return <Zap size={size} color={color} />
    case "shopping-bag":
      return <ShoppingBag size={size} color={color} />
    case "heart-pulse":
      return <HeartPulse size={size} color={color} />
    case "home":
      return <Home size={size} color={color} />
    case "gamepad-2":
      return <Gamepad2 size={size} color={color} />
    case "plane":
      return <Plane size={size} color={color} />
    case "graduation-cap":
      return <GraduationCap size={size} color={color} />
    case "wallet":
      return <Wallet size={size} color={color} />
    case "arrow-left-right":
      return <ArrowLeftRight size={size} color={color} />
    case "tag":
    default:
      return <Tag size={size} color={color} />
  }
}
