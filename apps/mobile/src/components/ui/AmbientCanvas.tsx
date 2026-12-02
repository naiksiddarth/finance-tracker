import React, { useEffect } from "react"
import { Dimensions, StyleSheet, View } from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated"
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg"
import { useLiquidTheme } from "@/context/ThemeContext"

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window")

interface BlobProps {
  id: string
  color: string
  size: number
  top: number
  left: number
  delayMs: number
}

function MeshBlob({ id, color, size, top, left, delayMs }: BlobProps) {
  const tx = useSharedValue(0)
  const ty = useSharedValue(0)
  const scale = useSharedValue(1)

  useEffect(() => {
    tx.set(
      withDelay(
        delayMs,
        withRepeat(
          withSequence(
            withTiming(24, {
              duration: 7500,
              easing: Easing.inOut(Easing.sin),
            }),
            withTiming(-18, {
              duration: 7500,
              easing: Easing.inOut(Easing.sin),
            }),
            withTiming(0, { duration: 7500, easing: Easing.inOut(Easing.sin) })
          ),
          -1,
          false
        )
      )
    )
    ty.set(
      withDelay(
        delayMs,
        withRepeat(
          withSequence(
            withTiming(-18, {
              duration: 8200,
              easing: Easing.inOut(Easing.sin),
            }),
            withTiming(22, {
              duration: 8200,
              easing: Easing.inOut(Easing.sin),
            }),
            withTiming(0, { duration: 8200, easing: Easing.inOut(Easing.sin) })
          ),
          -1,
          false
        )
      )
    )
    scale.set(
      withDelay(
        delayMs,
        withRepeat(
          withSequence(
            withTiming(1.08, {
              duration: 9000,
              easing: Easing.inOut(Easing.sin),
            }),
            withTiming(0.95, {
              duration: 9000,
              easing: Easing.inOut(Easing.sin),
            }),
            withTiming(1, { duration: 9000, easing: Easing.inOut(Easing.sin) })
          ),
          -1,
          false
        )
      )
    )
  }, [delayMs, scale, tx, ty])

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.get() },
      { translateY: ty.get() },
      { scale: scale.get() },
    ],
  }))

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          width: size,
          height: size,
          top,
          left,
        },
        animatedStyle,
      ]}
    >
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={color} stopOpacity="1" />
            <Stop offset="55%" stopColor={color} stopOpacity="0.45" />
            <Stop offset="100%" stopColor={color} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width={size} height={size} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  )
}

export function AmbientCanvas() {
  const { theme } = useLiquidTheme()

  return (
    <View
      style={[StyleSheet.absoluteFill, { backgroundColor: theme.bgBase }]}
      pointerEvents="none"
    >
      <LinearGradient
        colors={theme.bgGradient}
        start={{ x: 0.2, y: 0.1 }}
        end={{ x: 0.8, y: 0.9 }}
        style={StyleSheet.absoluteFill}
      />
      <MeshBlob
        id="blob1"
        color={theme.blobs[0]}
        size={380}
        top={-90}
        left={-100}
        delayMs={0}
      />
      <MeshBlob
        id="blob2"
        color={theme.blobs[1]}
        size={400}
        top={100}
        left={SCREEN_W - 260}
        delayMs={800}
      />
      <MeshBlob
        id="blob3"
        color={theme.blobs[2]}
        size={360}
        top={SCREEN_H - 360}
        left={-80}
        delayMs={1400}
      />
      <MeshBlob
        id="blob4"
        color={theme.blobs[3]}
        size={340}
        top={SCREEN_H - 250}
        left={SCREEN_W - 220}
        delayMs={2100}
      />
    </View>
  )
}
