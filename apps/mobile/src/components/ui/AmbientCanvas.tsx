import React from "react"
import { StyleSheet, View } from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { useLiquidTheme } from "@/context/ThemeContext"

export function AmbientCanvas() {
  const { theme } = useLiquidTheme()

  return (
    <View
      style={[StyleSheet.absoluteFill, { backgroundColor: theme.bgBase }]}
      pointerEvents="none"
    >
      <LinearGradient
        colors={theme.bgGradient}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  )
}
