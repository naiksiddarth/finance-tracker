import { Platform } from "react-native"
import * as Haptics from "expo-haptics"

export type HapticMode = "off" | "minimal" | "standard"
export type HapticKind = "success" | "error" | "selection" | "impact"

export interface HapticModeOption {
  value: HapticMode
  label: string
  description: string
}

export const HAPTIC_MODE_OPTIONS: HapticModeOption[] = [
  {
    value: "off",
    label: "Off",
    description: "Haptic feedback is turned off",
  },
  {
    value: "minimal",
    label: "Minimal",
    description: "Only on primary outcomes like saving, creating, or errors",
  },
  {
    value: "standard",
    label: "Standard",
    description: "Tactile feedback for navigation, taps, and outcomes",
  },
]

const HAPTIC_MODE_VALUES: HapticMode[] = ["off", "minimal", "standard"]

let currentHapticMode: HapticMode = "standard"

export function isHapticMode(value: unknown): value is HapticMode {
  return (
    typeof value === "string" &&
    HAPTIC_MODE_VALUES.includes(value as HapticMode)
  )
}

export function setCurrentHapticMode(mode: HapticMode) {
  currentHapticMode = mode
}

export function getCurrentHapticMode(): HapticMode {
  return currentHapticMode
}

export function triggerHaptic(kind: HapticKind, modeOverride?: HapticMode) {
  const mode = modeOverride ?? currentHapticMode
  if (Platform.OS === "web" || mode === "off") {
    return
  }

  if (mode === "minimal" && (kind === "selection" || kind === "impact")) {
    return
  }

  if (Platform.OS === "android") {
    const androidType =
      kind === "success"
        ? Haptics.AndroidHaptics.Confirm
        : kind === "error"
          ? Haptics.AndroidHaptics.Reject
          : kind === "impact"
            ? Haptics.AndroidHaptics.Context_Click
            : Haptics.AndroidHaptics.Segment_Tick

    void Haptics.performAndroidHapticsAsync(androidType).catch(() => undefined)
    return
  }

  switch (kind) {
    case "success":
      void Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success
      ).catch(() => undefined)
      break
    case "error":
      void Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Error
      ).catch(() => undefined)
      break
    case "impact":
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(
        () => undefined
      )
      break
    case "selection":
      void Haptics.selectionAsync().catch(() => undefined)
      break
  }
}
