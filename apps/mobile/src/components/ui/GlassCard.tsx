import React from "react"
import {
  Platform,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native"
import { BlurView } from "expo-blur"
import { LinearGradient } from "expo-linear-gradient"
import { GLASS_TOKENS } from "@/theme/themes"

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
  borderRadius = 24,
  intensity = 34,
  strong = false,
}: GlassCardProps) {
  const gradientColors = strong
    ? GLASS_TOKENS.surfaceStrongGradient
    : GLASS_TOKENS.surfaceGradient

  return (
    <View
      style={[
        styles.wrapper,
        {
          borderRadius,
          borderColor: GLASS_TOKENS.border,
        },
        style,
      ]}
    >
      {Platform.OS === "ios" && (
        <BlurView
          intensity={intensity}
          tint="dark"
          style={[StyleSheet.absoluteFill, { borderRadius }]}
        />
      )}
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[StyleSheet.absoluteFill, { borderRadius }]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.innerHighlight,
          {
            borderTopLeftRadius: borderRadius,
            borderTopRightRadius: borderRadius,
          },
        ]}
      />
      <View style={contentStyle}>{children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: "hidden",
    borderWidth: 1,
    backgroundColor:
      Platform.OS === "ios"
        ? "rgba(15, 23, 42, 0.30)"
        : "rgba(17, 27, 45, 0.88)",
    ...Platform.select({
      ios: {
        shadowColor: "#020814",
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: 0.36,
        shadowRadius: 24,
      },
      default: {},
    }),
  },
  innerHighlight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.22)",
  },
})
