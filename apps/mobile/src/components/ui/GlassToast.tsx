import React from "react"
import { StyleSheet, Text, View } from "react-native"
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useLiquidTheme } from "@/context/ThemeContext"

export function GlassToast() {
  const { toastMessage } = useLiquidTheme()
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
        style={styles.toast}
      >
        <Text style={styles.text}>{toastMessage}</Text>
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
    backgroundColor: "rgba(15, 23, 42, 0.90)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.24)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 18,
    elevation: 10,
  },
  text: {
    color: "#ffffff",
    fontSize: 12.5,
    fontWeight: "600",
  },
})
