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
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { GlassPill } from "@/components/ui/GlassPill"
import { useLiquidTheme } from "@/context/ThemeContext"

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
  const { theme } = useLiquidTheme()

  const selectedLabel =
    options.find((opt) => opt.key === selectedKey)?.label ?? selectedKey

  return (
    <>
      <GlassPill
        onPress={() => setOpen(true)}
        contentStyle={styles.triggerContent}
      >
        <Text style={[styles.triggerLabel, { color: theme.textPrimary }]}>
          {selectedLabel}
        </Text>
        <ChevronDown size={14} color={theme.textPrimary} />
      </GlassPill>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable
          style={[styles.backdrop, { backgroundColor: theme.modalBackdrop }]}
          onPress={() => setOpen(false)}
        >
          <View
            style={[
              styles.popoverWrap,
              {
                top: Math.max(insets.top + 52, 64),
                backgroundColor: theme.modalSurface,
                borderColor: theme.borderStrong,
              },
            ]}
          >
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
                      isSelected && { backgroundColor: theme.primaryBg },
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        {
                          color: isSelected
                            ? theme.primaryText
                            : theme.textSecondary,
                        },
                        isSelected && styles.optionTextSelected,
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {isSelected && (
                      <Check size={14} color={theme.primaryText} />
                    )}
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
    fontSize: 13,
    fontWeight: "600",
  },
  backdrop: {
    flex: 1,
  },
  popoverWrap: {
    position: "absolute",
    right: 18,
    width: 168,
    maxHeight: 280,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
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
  optionText: {
    fontSize: 13.5,
    fontWeight: "500",
  },
  optionTextSelected: {
    fontWeight: "700",
  },
})
