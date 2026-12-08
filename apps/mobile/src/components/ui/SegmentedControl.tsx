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
import { useLiquidTheme } from "@/context/ThemeContext"
import { triggerHaptic } from "@/utils/haptics"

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
  equalWidth?: boolean
}

interface SegmentLayout {
  x: number
  width: number
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  style,
  compact = false,
  equalWidth = false,
}: SegmentedControlProps<T>) {
  const { theme } = useLiquidTheme()
  const [layouts, setLayouts] = useState<Record<string, SegmentLayout>>({})
  const padding = 3

  const activeLayout = layouts[value]
  const translateX = useSharedValue(0)
  const thumbWidth = useSharedValue(0)

  useEffect(() => {
    if (activeLayout) {
      const springConfig = {
        damping: 18,
        stiffness: 210,
        mass: 0.85,
      }
      translateX.set(withSpring(activeLayout.x, springConfig))
      thumbWidth.set(withSpring(activeLayout.width, springConfig))
    }
  }, [activeLayout, thumbWidth, translateX])

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.get() - padding }],
    width: thumbWidth.get(),
  }))

  const handleSegmentLayout =
    (optionValue: string) => (event: LayoutChangeEvent) => {
      const { x, width } = event.nativeEvent.layout
      setLayouts((prev) => {
        const current = prev[optionValue]
        if (current && current.x === x && current.width === width) {
          return prev
        }
        return { ...prev, [optionValue]: { x, width } }
      })
    }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.segmentTrackBg,
          borderColor: theme.border,
        },
        style,
      ]}
    >
      {activeLayout && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.thumb,
            {
              top: padding,
              bottom: padding,
              left: padding,
              backgroundColor: theme.segmentThumbBg,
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
            onLayout={handleSegmentLayout(option.value)}
            onPress={() => {
              if (option.value !== value) {
                triggerHaptic("selection")
              }
              onChange(option.value)
            }}
            style={[
              styles.button,
              equalWidth && styles.buttonEqual,
              compact ? styles.buttonCompact : styles.buttonRegular,
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                compact && styles.labelCompact,
                {
                  color: isActive
                    ? theme.segmentActiveText
                    : theme.segmentInactiveText,
                },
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
    borderWidth: 1,
    position: "relative",
  },
  thumb: {
    position: "absolute",
    borderRadius: 9999,
  },
  button: {
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  buttonEqual: {
    flex: 1,
  },
  buttonRegular: {
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  buttonCompact: {
    paddingVertical: 6,
    paddingHorizontal: 11,
  },
  label: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  labelCompact: {
    fontSize: 11.5,
  },
})
