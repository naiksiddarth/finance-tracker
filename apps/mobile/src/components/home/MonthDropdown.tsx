import React, { useState } from "react"
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native"
import { Check, ChevronDown } from "lucide-react-native"
import { BlurView } from "expo-blur"
import { LinearGradient } from "expo-linear-gradient"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { GlassPill } from "@/components/ui/GlassPill"
import { GLASS_TOKENS } from "@/theme/themes"

export interface MonthOption {
  key: string
  label: string
}

interface MonthDropdownProps {
  options: MonthOption[]
  selectedKey: string
  onSelect: (key: string) => void
}

export function MonthDropdown({
  options,
  selectedKey,
  onSelect,
}: MonthDropdownProps) {
  const [open, setOpen] = useState(false)
  const insets = useSafeAreaInsets()

  const selectedLabel =
    options.find((opt) => opt.key === selectedKey)?.label ?? selectedKey

  return (
    <>
      <GlassPill
        onPress={() => setOpen(true)}
        contentStyle={styles.triggerContent}
      >
        <Text style={styles.triggerLabel}>{selectedLabel}</Text>
        <ChevronDown size={14} color={GLASS_TOKENS.textPrimary} />
      </GlassPill>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <View
            style={[styles.popoverWrap, { top: Math.max(insets.top + 52, 64) }]}
          >
            <BlurView
              intensity={42}
              tint="dark"
              experimentalBlurMethod="dimezisBlurView"
              style={StyleSheet.absoluteFill}
            />
            <LinearGradient
              colors={["rgba(15, 23, 42, 0.88)", "rgba(15, 23, 42, 0.95)"]}
              style={StyleSheet.absoluteFill}
            />
            <ScrollView
              style={styles.menuScroll}
              showsVerticalScrollIndicator={false}
            >
              {options.map((opt) => {
                const isSelected = opt.key === selectedKey
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => {
                      onSelect(opt.key)
                      setOpen(false)
                    }}
                    style={[
                      styles.optionRow,
                      isSelected && styles.optionRowSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        isSelected && styles.optionTextSelected,
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {isSelected && <Check size={14} color="#2dd4bf" />}
                  </Pressable>
                )
              })}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  triggerContent: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 6,
  },
  triggerLabel: {
    color: GLASS_TOKENS.textPrimary,
    fontSize: 13,
    fontWeight: "600",
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(3, 8, 18, 0.35)",
  },
  popoverWrap: {
    position: "absolute",
    right: 18,
    width: 168,
    maxHeight: 280,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.22)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.48,
    shadowRadius: 28,
    elevation: 14,
  },
  menuScroll: {
    padding: 6,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  optionRowSelected: {
    backgroundColor: "rgba(255, 255, 255, 0.16)",
  },
  optionText: {
    fontSize: 13.5,
    fontWeight: "500",
    color: GLASS_TOKENS.textSecondary,
  },
  optionTextSelected: {
    color: "#ffffff",
    fontWeight: "700",
  },
})
