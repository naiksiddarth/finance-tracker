import React, { useEffect, useState } from "react"
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native"
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated"
import { GLASS_TOKENS } from "@/theme/themes"

export interface SegmentOption<T extends string> {
  value: T
  label: string
}

interface SegmentedControlProps<T extends string> {
  options: Array<SegmentOption<T>>
  value: T
  onChange: (value: T) => void
  style?: StyleProp<ViewStyle>
  compact?: boolean
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  style,
  compact = false,
}: SegmentedControlProps<T>) {
  const [containerWidth, setContainerWidth] = useState(0)
  const activeIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === value)
  )
  const padding = 3
  const itemWidth =
    containerWidth > 0 ? (containerWidth - padding * 2) / options.length : 0

  const translateX = useSharedValue(0)

  useEffect(() => {
    if (itemWidth > 0) {
      translateX.set(
        withSpring(activeIndex * itemWidth, {
          damping: 18,
          stiffness: 210,
          mass: 0.85,
        })
      )
    }
  }, [activeIndex, itemWidth, translateX])

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.get() }],
  }))

  const handleLayout = (event: LayoutChangeEvent) => {
    setContainerWidth(event.nativeEvent.layout.width)
  }

  return (
    <View onLayout={handleLayout} style={[styles.container, style]}>
      {itemWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.thumb,
            {
              width: itemWidth,
              top: padding,
              bottom: padding,
              left: padding,
            },
            thumbStyle,
          ]}
        />
      )}
      {options.map((option) => {
        const isActive = option.value === value
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[
              styles.button,
              compact ? styles.buttonCompact : styles.buttonRegular,
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                compact && styles.labelCompact,
                isActive && styles.labelActive,
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 3,
    borderRadius: 9999,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.16)",
    position: "relative",
  },
  thumb: {
    position: "absolute",
    borderRadius: 9999,
    backgroundColor: "rgba(255, 255, 255, 0.22)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.28)",
  },
  button: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  buttonRegular: {
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  buttonCompact: {
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: GLASS_TOKENS.textSecondary,
  },
  labelCompact: {
    fontSize: 11.5,
  },
  labelActive: {
    color: "#ffffff",
  },
})
