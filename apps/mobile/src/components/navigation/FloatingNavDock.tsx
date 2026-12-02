import React, { useEffect, useState } from "react"
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from "react-native"
import * as Haptics from "expo-haptics"
import { LinearGradient } from "expo-linear-gradient"
import { Home, Plus, Settings, Users } from "lucide-react-native"
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { GlassPill } from "@/components/ui/GlassPill"
import { useLiquidTheme } from "@/context/ThemeContext"
import { GLASS_TOKENS } from "@/theme/themes"

export type TabRoute = "home" | "split" | "settings"

interface FloatingNavDockProps {
  activeTab: TabRoute
  onChangeTab: (tab: TabRoute) => void
  onPressAdd: () => void
}

const TABS: Array<{ key: TabRoute; label: string }> = [
  { key: "home", label: "Home" },
  { key: "split", label: "Split" },
  { key: "settings", label: "Settings" },
]

export function FloatingNavDock({
  activeTab,
  onChangeTab,
  onPressAdd,
}: FloatingNavDockProps) {
  const insets = useSafeAreaInsets()
  const { theme } = useLiquidTheme()
  const [pillWidth, setPillWidth] = useState(0)

  const activeIndex = Math.max(
    0,
    TABS.findIndex((t) => t.key === activeTab)
  )
  const pad = 5
  const tabWidth = pillWidth > 0 ? (pillWidth - pad * 2) / TABS.length : 0

  const translateX = useSharedValue(0)

  useEffect(() => {
    if (tabWidth > 0) {
      translateX.set(
        withSpring(activeIndex * tabWidth, {
          damping: 18,
          stiffness: 210,
          mass: 0.85,
        })
      )
    }
  }, [activeIndex, tabWidth, translateX])

  const activePillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.get() }],
  }))

  const handleLayout = (event: LayoutChangeEvent) => {
    setPillWidth(event.nativeEvent.layout.width)
  }

  return (
    <View
      pointerEvents="box-none"
      style={[styles.dock, { bottom: Math.max(insets.bottom + 8, 16) }]}
    >
      <GlassPill style={styles.navPillWrap} contentStyle={styles.navPill}>
        <View onLayout={handleLayout} style={styles.navInner}>
          {tabWidth > 0 && (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.activeIndicator,
                {
                  width: tabWidth,
                  left: pad,
                  top: pad,
                  bottom: pad,
                },
                activePillStyle,
              ]}
            />
          )}

          {TABS.map((tab) => {
            const isActive = tab.key === activeTab
            const color = isActive ? "#ffffff" : GLASS_TOKENS.textSecondary

            return (
              <Pressable
                key={tab.key}
                onPress={() => {
                  void Haptics.selectionAsync()
                  onChangeTab(tab.key)
                }}
                style={styles.navItem}
              >
                {tab.key === "home" && <Home size={20} color={color} />}
                {tab.key === "split" && <Users size={20} color={color} />}
                {tab.key === "settings" && <Settings size={20} color={color} />}
                <Text
                  style={[styles.navLabel, isActive && styles.navLabelActive]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </GlassPill>

      <Pressable
        onPress={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
          onPressAdd()
        }}
        accessibilityLabel="Add Transaction"
        style={({ pressed }) => [
          styles.fabWrap,
          pressed && { transform: [{ scale: 0.92 }] },
        ]}
      >
        <LinearGradient
          colors={theme.accentGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fab}
        >
          <Plus size={25} color="#ffffff" strokeWidth={2.4} />
        </LinearGradient>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  dock: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    zIndex: 40,
  },
  navPillWrap: {
    flex: 1,
    height: 60,
  },
  navPill: {
    flex: 1,
    height: 60,
  },
  navInner: {
    flex: 1,
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    padding: 5,
    position: "relative",
  },
  activeIndicator: {
    position: "absolute",
    borderRadius: 9999,
    backgroundColor: "rgba(255, 255, 255, 0.20)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.30)",
  },
  navItem: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    zIndex: 1,
  },
  navLabel: {
    fontSize: 10.5,
    fontWeight: "600",
    color: GLASS_TOKENS.textSecondary,
  },
  navLabelActive: {
    color: "#ffffff",
  },
  fabWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#2dd4bf",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.36,
        shadowRadius: 18,
      },
      default: {},
    }),
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.42)",
  },
})
