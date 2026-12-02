import React from "react"
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native"
import { useLiquidTheme } from "@/context/ThemeContext"

interface GlassCardProps {
  children: React.ReactNode
  style?: StyleProp<ViewStyle>
  contentStyle?: StyleProp<ViewStyle>
  borderRadius?: number
  intensity?: number
  strong?: boolean
}

export function GlassCard({
  children,
  style,
  contentStyle,
  borderRadius = 20,
  strong = false,
}: GlassCardProps) {
  const { theme } = useLiquidTheme()

  return (
    <View
      style={[
        styles.wrapper,
        {
          borderRadius,
          borderColor: strong ? theme.borderStrong : theme.border,
          backgroundColor: strong ? theme.surfaceStrong : theme.surface,
        },
        style,
      ]}
    >
      <View style={contentStyle}>{children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: "hidden",
    borderWidth: 1,
  },
})
