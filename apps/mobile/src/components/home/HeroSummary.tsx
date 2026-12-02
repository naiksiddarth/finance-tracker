import React from "react"
import { Pressable, StyleSheet, Text, View } from "react-native"
import { Eye, EyeOff } from "lucide-react-native"
import {
  CurrencySymbols,
  type Currency,
} from "@finance-tracker/shared/constants/transactions"
import { GLASS_TOKENS } from "@/theme/themes"
import { formatMoney } from "@/utils/format"

interface HeroSummaryProps {
  totalExpense: number
  totalIncome: number
  previousExpense: number
  currency: Currency
  isMasked: boolean
  onToggleMask: () => void
  budgetAlertExceeded: boolean
}

export function HeroSummary({
  totalExpense,
  totalIncome,
  previousExpense,
  currency,
  isMasked,
  onToggleMask,
  budgetAlertExceeded,
}: HeroSummaryProps) {
  const symbol = CurrencySymbols[currency] ?? "₹"

  let trendPositive = true
  let trendLabel = "No prior month"

  if (previousExpense > 0) {
    const diffPct = Math.round(
      ((totalExpense - previousExpense) / previousExpense) * 100
    )
    trendPositive = diffPct <= 0
    const arrow = trendPositive ? "↓" : "↑"
    trendLabel = `${arrow} ${Math.abs(diffPct)}% vs last month`
  } else if (totalExpense > 0) {
    trendPositive = false
    trendLabel = "↑ New spend this month"
  }

  return (
    <View style={styles.container}>
      <View style={styles.amountRow}>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[styles.heroAmount, isMasked && styles.heroAmountMasked]}
        >
          {isMasked
            ? `${symbol} ••••••`
            : formatMoney(totalExpense, currency, true)}
        </Text>

        <Pressable
          onPress={onToggleMask}
          accessibilityLabel={
            isMasked ? "Show monthly expense" : "Hide monthly expense"
          }
          style={({ pressed }) => [
            styles.eyeBtn,
            pressed && { transform: [{ scale: 0.92 }] },
          ]}
        >
          {isMasked ? (
            <EyeOff size={18} color={GLASS_TOKENS.textPrimary} />
          ) : (
            <Eye size={18} color={GLASS_TOKENS.textPrimary} />
          )}
        </Pressable>
      </View>

      <View style={styles.metaRow}>
        <View
          style={[
            styles.trendPill,
            trendPositive ? styles.trendPositive : styles.trendNegative,
          ]}
        >
          <Text
            style={[
              styles.trendText,
              {
                color: trendPositive ? GLASS_TOKENS.mint : GLASS_TOKENS.coral,
              },
            ]}
          >
            {trendLabel}
          </Text>
        </View>

        <View style={styles.incomeChip}>
          <Text style={styles.incomeChipText}>
            Income:{" "}
            {isMasked
              ? `${symbol} •••••`
              : formatMoney(totalIncome, currency, false)}
          </Text>
        </View>

        {budgetAlertExceeded && !isMasked && (
          <View style={styles.alertChip}>
            <Text style={styles.alertChipText}>Over budget</Text>
          </View>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  heroAmount: {
    flex: 1,
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -1,
    color: "#ffffff",
    fontVariant: ["tabular-nums"],
  },
  heroAmountMasked: {
    letterSpacing: 1.5,
    color: "rgba(255, 255, 255, 0.9)",
  },
  eyeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.20)",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  trendPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 9999,
    borderWidth: 1,
  },
  trendPositive: {
    backgroundColor: GLASS_TOKENS.mintBg,
    borderColor: GLASS_TOKENS.mintBorder,
  },
  trendNegative: {
    backgroundColor: GLASS_TOKENS.coralBg,
    borderColor: GLASS_TOKENS.coralBorder,
  },
  trendText: {
    fontSize: 12,
    fontWeight: "600",
  },
  incomeChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 9999,
    backgroundColor: "rgba(255, 255, 255, 0.07)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
  },
  incomeChipText: {
    fontSize: 12,
    fontWeight: "500",
    color: GLASS_TOKENS.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  alertChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9999,
    backgroundColor: GLASS_TOKENS.coralBg,
    borderWidth: 1,
    borderColor: GLASS_TOKENS.coralBorder,
  },
  alertChipText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: GLASS_TOKENS.coral,
  },
})
