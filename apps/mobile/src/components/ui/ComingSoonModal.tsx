import React from "react"
import { Modal, Pressable, StyleSheet, Text, View } from "react-native"
import { Clock, X } from "lucide-react-native"
import { useLiquidTheme } from "@/context/ThemeContext"

export interface ComingSoonInfo {
  title: string
  description: string
}

interface ComingSoonPopupProps {
  info: ComingSoonInfo | null
  onClose: () => void
}

export function ComingSoonOverlay({ info, onClose }: ComingSoonPopupProps) {
  const { theme } = useLiquidTheme()

  if (!info) return null

  return (
    <View
      style={[
        styles.backdrop,
        StyleSheet.absoluteFill,
        styles.overlayAbsolute,
        { backgroundColor: theme.modalBackdrop },
      ]}
    >
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.modalSurface,
            borderColor: theme.borderStrong,
          },
        ]}
      >
        <View style={styles.topRow}>
          <View
            style={[
              styles.badge,
              {
                backgroundColor: theme.surfaceSubtle,
                borderColor: theme.border,
              },
            ]}
          >
            <Clock size={12} color={theme.textPrimary} />
            <Text style={[styles.badgeText, { color: theme.textPrimary }]}>
              Coming Soon
            </Text>
          </View>

          <Pressable
            onPress={onClose}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Close coming soon dialog"
          >
            <X size={18} color={theme.textPrimary} />
          </Pressable>
        </View>

        <Text style={[styles.title, { color: theme.textPrimary }]}>
          {info.title}
        </Text>
        <Text style={[styles.description, { color: theme.textMuted }]}>
          {info.description}
        </Text>

        <Pressable
          onPress={onClose}
          style={({ pressed }) => [
            styles.btn,
            { backgroundColor: theme.primaryBg },
            pressed && { transform: [{ scale: 0.98 }] },
          ]}
        >
          <Text style={[styles.btnText, { color: theme.primaryText }]}>
            Got it
          </Text>
        </Pressable>
      </View>
    </View>
  )
}

export function ComingSoonModal({ info, onClose }: ComingSoonPopupProps) {
  return (
    <Modal
      visible={info !== null}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <ComingSoonOverlay info={info} onClose={onClose} />
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlayAbsolute: {
    zIndex: 50,
  },
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  card: {
    width: "100%",
    maxWidth: 330,
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    gap: 10,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9999,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  title: {
    fontSize: 16.5,
    fontWeight: "700",
    marginTop: 2,
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
  },
  btn: {
    marginTop: 4,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: {
    fontSize: 14,
    fontWeight: "700",
  },
})
