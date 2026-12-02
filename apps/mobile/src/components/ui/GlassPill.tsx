import React from "react"
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native"
import { useLiquidTheme } from "@/context/ThemeContext"

interface GlassPillProps {
  children: React.ReactNode
  style?: StyleProp<ViewStyle>
  contentStyle?: StyleProp<ViewStyle>
  onPress?: () => void
  intensity?: number
}

export function GlassPill({
  children,
  style,
  contentStyle,
  onPress,
}: GlassPillProps) {
  const { theme } = useLiquidTheme()

  const inner = (
    <View
      style={[
        styles.pill,
        {
          borderColor: theme.border,
          backgroundColor: theme.surfaceStrong,
        },
        style,
      ]}
    >
      <View style={[styles.content, contentStyle]}>{children}</View>
    </View>
  )

  if (!onPress) {
    return inner
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [pressed && { transform: [{ scale: 0.96 }] }]}
    >
      {inner}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: 9999,
    overflow: "hidden",
    borderWidth: 1,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
  },
})
