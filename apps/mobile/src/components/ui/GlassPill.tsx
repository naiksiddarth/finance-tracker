import React from "react"
import {
  Platform,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native"
import { BlurView } from "expo-blur"
import { LinearGradient } from "expo-linear-gradient"
import { GLASS_TOKENS } from "@/theme/themes"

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
  intensity = 32,
}: GlassPillProps) {
  const inner = (
    <View style={[styles.pill, style]}>
      {Platform.OS === "ios" && (
        <BlurView
          intensity={intensity}
          tint="dark"
          style={[StyleSheet.absoluteFill, { borderRadius: 9999 }]}
        />
      )}
      <LinearGradient
        colors={GLASS_TOKENS.surfaceStrongGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[StyleSheet.absoluteFill, { borderRadius: 9999 }]}
      />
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
    borderColor: GLASS_TOKENS.border,
    backgroundColor:
      Platform.OS === "ios"
        ? "rgba(15, 23, 42, 0.36)"
        : "rgba(17, 27, 45, 0.90)",
    ...Platform.select({
      ios: {
        shadowColor: "#020814",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.32,
        shadowRadius: 16,
      },
      default: {},
    }),
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
  },
})
