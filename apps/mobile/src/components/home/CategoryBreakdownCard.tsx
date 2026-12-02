import React from "react"
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import Svg, { Circle, G } from "react-native-svg"
import {
  CurrencySymbols,
  type Currency,
} from "@finance-tracker/shared/constants/transactions"
import { GlassCard } from "@/components/ui/GlassCard"
import { useLiquidTheme } from "@/context/ThemeContext"
import { formatCompactMoney, formatMoney } from "@/utils/format"

export interface CategorySpendRow {
  categoryId: string
  name: string
  amount: number
  pct: number
  color: string
}

interface CategoryBreakdownCardProps {
  rows: CategorySpendRow[]
  totalExpense: number
  currency: Currency
  isMasked: boolean
  highlightedCategoryId: string | null
  onSelectCategory: (categoryId: string | null) => void
}

function computeDonutSegments(
  rows: CategorySpendRow[],
  totalExpense: number,
  circumference: number,
  gap: number
) {
  let runningOffset = 0
  return rows.map((cat) => {
    const fraction = totalExpense > 0 ? cat.amount / totalExpense : 0
    const rawLength = fraction * circumference
    const dashLength = Math.max(0, rawLength - gap)
    const offset = runningOffset
    runningOffset += rawLength
    return {
      ...cat,
      dashLength,
      offset,
    }
  })
}

export function CategoryBreakdownCard({
  rows,
  totalExpense,
  currency,
  isMasked,
  highlightedCategoryId,
  onSelectCategory,
}: CategoryBreakdownCardProps) {
  const { theme } = useLiquidTheme()
  const symbol = CurrencySymbols[currency] ?? "₹"
  const radius = 48
  const circumference = 2 * Math.PI * radius
  const gap = rows.length > 1 ? 8 : 0

  const activeCategory = rows.find(
    (item) => item.categoryId === highlightedCategoryId
  )

  const toggleCategory = (categoryId: string) => {
    onSelectCategory(highlightedCategoryId === categoryId ? null : categoryId)
  }

  const segments = React.useMemo(
    () => computeDonutSegments(rows, totalExpense, circumference, gap),
    [rows, totalExpense, circumference, gap]
  )

  return (
    <GlassCard style={styles.card} contentStyle={styles.cardContent}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          Category Breakdown
        </Text>
        <Text style={[styles.countLabel, { color: theme.textMuted }]}>
          {rows.length} {rows.length === 1 ? "category" : "categories"}
        </Text>
      </View>

      {rows.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            No expense categories recorded for this month yet.
          </Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {/* Fixed Left Donut Chart */}
          <View style={styles.donutWrap}>
            <Svg width={122} height={122} viewBox="0 0 140 140">
              <G rotation={-90} origin="70, 70">
                {segments.map((cat) => {
                  const isHighlighted = highlightedCategoryId === cat.categoryId
                  const isDimmed =
                    highlightedCategoryId !== null &&
                    highlightedCategoryId !== cat.categoryId

                  return (
                    <Circle
                      key={cat.categoryId}
                      cx={70}
                      cy={70}
                      r={radius}
                      fill="none"
                      stroke={cat.color}
                      strokeWidth={isHighlighted ? 20 : 16}
                      strokeLinecap="round"
                      strokeOpacity={isDimmed ? 0.35 : 1}
                      strokeDasharray={`${cat.dashLength} ${circumference}`}
                      strokeDashoffset={-cat.offset}
                      onPress={() => toggleCategory(cat.categoryId)}
                    />
                  )
                })}
              </G>
            </Svg>

            <Pressable
              onPress={() => onSelectCategory(null)}
              style={styles.donutCenter}
            >
              <Text
                numberOfLines={1}
                style={[styles.donutCenterLabel, { color: theme.textMuted }]}
              >
                {activeCategory ? activeCategory.name : "Total"}
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.donutCenterValue, { color: theme.textPrimary }]}
              >
                {isMasked
                  ? `${symbol} ••••`
                  : formatCompactMoney(
                      activeCategory ? activeCategory.amount : totalExpense,
                      currency
                    )}
              </Text>
            </Pressable>
          </View>

          {/* Independently Scrollable Category Spending List */}
          <ScrollView
            style={styles.legendScroll}
            contentContainerStyle={styles.legendContent}
            nestedScrollEnabled
            showsVerticalScrollIndicator
            indicatorStyle={theme.isDark ? "white" : "black"}
          >
            {rows.map((cat) => {
              const isHighlighted = highlightedCategoryId === cat.categoryId
              const isDimmed =
                highlightedCategoryId !== null &&
                highlightedCategoryId !== cat.categoryId

              return (
                <Pressable
                  key={cat.categoryId}
                  onPress={() => toggleCategory(cat.categoryId)}
                  style={[
                    styles.legendItem,
                    isHighlighted && {
                      backgroundColor: theme.surfaceSubtle,
                      borderColor: theme.borderStrong,
                    },
                    isDimmed && styles.legendItemDimmed,
                  ]}
                >
                  <View style={styles.legendLeft}>
                    <View
                      style={[styles.legendDot, { backgroundColor: cat.color }]}
                    />
                    <Text
                      numberOfLines={1}
                      style={[styles.legendName, { color: theme.textPrimary }]}
                    >
                      {cat.name}
                    </Text>
                  </View>

                  <View style={styles.legendRight}>
                    <Text
                      style={[styles.legendAmt, { color: theme.textPrimary }]}
                    >
                      {isMasked
                        ? `${symbol}•••`
                        : formatMoney(cat.amount, currency, false)}
                    </Text>
                    <Text
                      style={[styles.legendPct, { color: theme.textMuted }]}
                    >
                      {cat.pct}%
                    </Text>
                  </View>
                </Pressable>
              )
            })}
          </ScrollView>
        </View>
      )}
    </GlassCard>
  )
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
  },
  cardContent: {
    padding: 15,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  title: {
    fontSize: 14,
    fontWeight: "700",
  },
  countLabel: {
    fontSize: 12,
    fontVariant: ["tabular-nums"],
  },
  emptyWrap: {
    paddingVertical: 24,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 13,
  },
  grid: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  donutWrap: {
    width: 122,
    height: 122,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  donutCenter: {
    position: "absolute",
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  donutCenterLabel: {
    fontSize: 9.5,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  donutCenterValue: {
    fontSize: 14,
    fontWeight: "800",
    marginTop: 2,
    fontVariant: ["tabular-nums"],
  },
  legendScroll: {
    flex: 1,
    maxHeight: 142,
  },
  legendContent: {
    gap: 6,
    paddingRight: 4,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "transparent",
  },
  legendItemDimmed: {
    opacity: 0.48,
  },
  legendLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    minWidth: 0,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  legendName: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: "500",
  },
  legendRight: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 5,
  },
  legendAmt: {
    fontSize: 12,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  legendPct: {
    fontSize: 11,
    fontWeight: "500",
    fontVariant: ["tabular-nums"],
    minWidth: 26,
    textAlign: "right",
  },
})
