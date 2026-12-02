import React from "react"
import { StyleSheet, View } from "react-native"
import { useLiquidTheme } from "@/context/ThemeContext"

export function AmbientCanvas() {
  const { theme } = useLiquidTheme()

  return (
    <View
      style={[StyleSheet.absoluteFill, { backgroundColor: theme.bgBase }]}
      pointerEvents="none"
    />
  )
}
