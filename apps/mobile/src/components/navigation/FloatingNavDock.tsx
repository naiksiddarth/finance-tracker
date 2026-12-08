import React, { useEffect, useState } from "react"
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from "react-native"
import { Home, Plus, Settings, Users, Wallet } from "lucide-react-native"
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { GlassPill } from "@/components/ui/GlassPill"
import { useLiquidTheme } from "@/context/ThemeContext"
import { triggerHaptic } from "@/utils/haptics"

export type TabRoute = "home" | "accounts" | "split" | "settings"

interface FloatingNavDockProps {
  activeTab: TabRoute
  onChangeTab: (tab: TabRoute) => void
  onPressAdd: () => void
}

const TABS: Array<{ key: TabRoute; label: string }> = [
  { key: "home", label: "Home" },
  { key: "accounts", label: "Accounts" },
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
                  backgroundColor: theme.primaryBg,
                },
                activePillStyle,
              ]}
            />
          )}

          {TABS.map((tab) => {
            const isActive = tab.key === activeTab
            const color = isActive ? theme.primaryText : theme.textMuted

            return (
              <Pressable
                key={tab.key}
                onPress={() => {
                  if (tab.key !== activeTab) {
                    triggerHaptic("selection")
                  }
                  onChangeTab(tab.key)
                }}
                style={styles.navItem}
              >
                {tab.key === "home" && <Home size={19} color={color} />}
                {tab.key === "accounts" && <Wallet size={19} color={color} />}
                {tab.key === "split" && <Users size={19} color={color} />}
                {tab.key === "settings" && <Settings size={19} color={color} />}
                <Text numberOfLines={1} style={[styles.navLabel, { color }]}>
                  {tab.label}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </GlassPill>

      <Pressable
        onPress={() => {
          triggerHaptic("impact")
          onPressAdd()
        }}
        accessibilityLabel="Add Transaction"
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: theme.primaryBg,
            borderColor: theme.border,
          },
          pressed && { transform: [{ scale: 0.92 }] },
        ]}
      >
        <Plus size={25} color={theme.primaryText} strokeWidth={2.5} />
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
    fontSize: 10,
    fontWeight: "700",
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
})
