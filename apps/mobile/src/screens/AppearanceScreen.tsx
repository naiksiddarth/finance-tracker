import React, { useEffect } from "react"
import {
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native"
import { ArrowLeft, Check, Moon, Sun, Vibrate } from "lucide-react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { GlassCard } from "@/components/ui/GlassCard"
import { useLiquidTheme } from "@/context/ThemeContext"
import { APP_THEMES, type ThemeKey } from "@/theme/themes"
import {
  HAPTIC_MODE_OPTIONS,
  triggerHaptic,
  type HapticMode,
} from "@/utils/haptics"

interface AppearanceScreenProps {
  onBack: () => void
}

export function AppearanceScreen({ onBack }: AppearanceScreenProps) {
  const insets = useSafeAreaInsets()
  const { themeKey, theme, setThemeKey, hapticMode, setHapticMode, showToast } =
    useLiquidTheme()

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        onBack()
        return true
      }
    )
    return () => subscription.remove()
  }, [onBack])

  const handleSelectHapticMode = (nextMode: HapticMode) => {
    setHapticMode(nextMode)
    if (nextMode === "minimal") {
      triggerHaptic("success", "minimal")
    } else if (nextMode === "standard") {
      triggerHaptic("selection", "standard")
    }
    const option = HAPTIC_MODE_OPTIONS.find((item) => item.value === nextMode)
    if (option) {
      showToast(`Haptic feedback: ${option.label}`)
    }
  }

  return (
    <View style={styles.flex}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(insets.top + 8, 20),
            paddingBottom: Math.max(insets.bottom + 32, 40),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Back to Settings"
            style={({ pressed }) => [
              styles.backBtn,
              {
                backgroundColor: theme.surfaceStrong,
                borderColor: theme.border,
              },
              pressed && { transform: [{ scale: 0.92 }] },
            ]}
          >
            <ArrowLeft size={19} color={theme.textPrimary} />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Look &amp; Tactile Feel
            </Text>
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              Theme &amp; Haptics
            </Text>
          </View>
        </View>

        {/* Theme Picker */}
        <GlassCard style={styles.groupCard} contentStyle={styles.groupContent}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            Theme
          </Text>
          <Text style={[styles.sectionDesc, { color: theme.textMuted }]}>
            Choose your preferred app appearance
          </Text>

          <View style={styles.themeGrid}>
            {(Object.keys(APP_THEMES) as ThemeKey[]).map((key) => {
              const item = APP_THEMES[key]
              const active = key === themeKey
              return (
                <Pressable
                  key={key}
                  onPress={() => {
                    if (key !== themeKey) {
                      triggerHaptic("selection")
                    }
                    setThemeKey(key)
                    showToast(`${item.label} theme enabled`)
                  }}
                  style={[
                    styles.themeChip,
                    active
                      ? {
                          backgroundColor: theme.primaryBg,
                          borderColor: theme.primaryBg,
                        }
                      : {
                          backgroundColor: theme.surfaceSubtle,
                          borderColor: theme.border,
                        },
                  ]}
                >
                  {key === "dark" ? (
                    <Moon
                      size={18}
                      color={active ? theme.primaryText : theme.textPrimary}
                    />
                  ) : (
                    <Sun
                      size={18}
                      color={active ? theme.primaryText : theme.textPrimary}
                    />
                  )}
                  <Text
                    style={[
                      styles.themeLabel,
                      {
                        color: active ? theme.primaryText : theme.textSecondary,
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </GlassCard>

        {/* Haptic Feedback */}
        <GlassCard style={styles.groupCard} contentStyle={styles.groupContent}>
          <View style={styles.hapticHeader}>
            <View
              style={[
                styles.hapticIcon,
                {
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: theme.border,
                },
              ]}
            >
              <Vibrate size={17} color={theme.textPrimary} />
            </View>
            <View style={styles.hapticTitleCol}>
              <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                Haptic Feedback
              </Text>
              <Text style={[styles.sectionDesc, { color: theme.textMuted }]}>
                Control vibration responses across the app
              </Text>
            </View>
          </View>

          <View style={styles.optionList}>
            {HAPTIC_MODE_OPTIONS.map((option) => {
              const active = option.value === hapticMode
              return (
                <Pressable
                  key={option.value}
                  onPress={() => handleSelectHapticMode(option.value)}
                  style={({ pressed }) => [
                    styles.optionRow,
                    active
                      ? {
                          backgroundColor: theme.surfaceStrong,
                          borderColor: theme.borderStrong,
                        }
                      : {
                          backgroundColor: theme.surfaceSubtle,
                          borderColor: theme.border,
                        },
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <View style={styles.optionTextCol}>
                    <Text
                      style={[styles.optionTitle, { color: theme.textPrimary }]}
                    >
                      {option.label}
                    </Text>
                    <Text
                      style={[styles.optionDesc, { color: theme.textMuted }]}
                    >
                      {option.description}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.radioCircle,
                      active
                        ? {
                            backgroundColor: theme.primaryBg,
                            borderColor: theme.primaryBg,
                          }
                        : {
                            borderColor: theme.borderStrong,
                          },
                    ]}
                  >
                    {active && <Check size={12} color={theme.primaryText} />}
                  </View>
                </Pressable>
              )
            })}
          </View>

          {hapticMode !== "off" && (
            <View style={[styles.previewRow, { borderTopColor: theme.border }]}>
              <Text style={[styles.previewLabel, { color: theme.textMuted }]}>
                Preview outcomes:
              </Text>
              <View style={styles.previewButtons}>
                <Pressable
                  onPress={() => triggerHaptic("success")}
                  style={({ pressed }) => [
                    styles.previewChip,
                    {
                      backgroundColor: theme.positiveBg,
                      borderColor: theme.positiveBorder,
                    },
                    pressed && { opacity: 0.75 },
                  ]}
                >
                  <Text
                    style={[styles.previewChipText, { color: theme.positive }]}
                  >
                    Success
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => triggerHaptic("error")}
                  style={({ pressed }) => [
                    styles.previewChip,
                    {
                      backgroundColor: theme.negativeBg,
                      borderColor: theme.negativeBorder,
                    },
                    pressed && { opacity: 0.75 },
                  ]}
                >
                  <Text
                    style={[styles.previewChipText, { color: theme.negative }]}
                  >
                    Failure
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
        </GlassCard>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 18,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
  },
  subtitle: {
    fontSize: 13.5,
    fontWeight: "500",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginTop: 1,
  },
  groupCard: {
    marginBottom: 14,
  },
  groupContent: {
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  sectionDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  themeGrid: {
    flexDirection: "row",
    gap: 10,
  },
  themeChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  themeLabel: {
    fontSize: 13,
    fontWeight: "700",
  },
  hapticHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  hapticIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  hapticTitleCol: {
    flex: 1,
  },
  optionList: {
    gap: 9,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 13,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  optionTextCol: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  optionDesc: {
    fontSize: 12,
    lineHeight: 16.5,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  previewRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  previewLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  previewButtons: {
    flexDirection: "row",
    gap: 8,
  },
  previewChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 9999,
    borderWidth: 1,
  },
  previewChipText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
})
