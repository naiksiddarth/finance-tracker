import React from "react"
import { StyleSheet, Text, View } from "react-native"
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useLiquidTheme } from "@/context/ThemeContext"

export function GlassToast() {
  const { toastMessage, theme } = useLiquidTheme()
  const insets = useSafeAreaInsets()

  if (!toastMessage) return null

  return (
    <View
      pointerEvents="none"
      style={[styles.container, { top: Math.max(insets.top + 8, 20) }]}
    >
      <Animated.View
        entering={FadeInUp.springify().damping(18).stiffness(220)}
        exiting={FadeOutUp.duration(180)}
        style={[
          styles.toast,
          {
            backgroundColor: theme.toastBg,
            borderColor: theme.border,
          },
        ]}
      >
        <Text style={[styles.text, { color: theme.toastText }]}>
          {toastMessage}
        </Text>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 20,
    right: 20,
    alignItems: "center",
    zIndex: 100,
  },
  toast: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 9999,
    borderWidth: 1,
  },
  text: {
    fontSize: 12.5,
    fontWeight: "700",
  },
})
