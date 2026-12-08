import React from "react"
import { Pressable, StyleSheet, Text, View } from "react-native"
import { Eye, EyeOff } from "lucide-react-native"
import {
  BudgetStatus,
  type BudgetStatus as BudgetStatusValue,
} from "@finance-tracker/shared/constants/budget"
import {
  CurrencySymbols,
  type Currency,
} from "@finance-tracker/shared/constants/transactions"
import { useLiquidTheme } from "@/context/ThemeContext"
import { formatMoney } from "@/utils/format"

interface HeroSummaryProps {
  totalExpense: number
  totalIncome: number
  previousExpense: number
  currency: Currency
  isMasked: boolean
  onToggleMask: () => void
  budgetAlertExceeded: boolean
  budgetStatus?: BudgetStatusValue | null
  budgetPctUsed?: number | null
  onPressBudgets?: () => void
}

export function HeroSummary({
  totalExpense,
  totalIncome,
  previousExpense,
  currency,
  isMasked,
  onToggleMask,
  budgetAlertExceeded,
  budgetStatus,
  budgetPctUsed,
  onPressBudgets,
}: HeroSummaryProps) {
  const { theme } = useLiquidTheme()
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
          style={[
            styles.heroAmount,
            { color: theme.textPrimary },
            isMasked && styles.heroAmountMasked,
          ]}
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
            {
              backgroundColor: theme.surfaceStrong,
              borderColor: theme.border,
            },
            pressed && { transform: [{ scale: 0.92 }] },
          ]}
        >
          {isMasked ? (
            <EyeOff size={18} color={theme.textPrimary} />
          ) : (
            <Eye size={18} color={theme.textPrimary} />
          )}
        </Pressable>
      </View>

      <View style={styles.metaRow}>
        <View
          style={[
            styles.trendPill,
            {
              backgroundColor: trendPositive
                ? theme.positiveBg
                : theme.negativeBg,
              borderColor: trendPositive
                ? theme.positiveBorder
                : theme.negativeBorder,
            },
          ]}
        >
          <Text
            style={[
              styles.trendText,
              {
                color: trendPositive ? theme.positive : theme.negative,
              },
            ]}
          >
            {trendLabel}
          </Text>
        </View>

        <View
          style={[
            styles.incomeChip,
            {
              backgroundColor: theme.surfaceStrong,
              borderColor: theme.border,
            },
          ]}
        >
          <Text style={[styles.incomeChipText, { color: theme.textSecondary }]}>
            Income:{" "}
            {isMasked
              ? `${symbol} •••••`
              : formatMoney(totalIncome, currency, false)}
          </Text>
        </View>

        {budgetAlertExceeded && !isMasked ? (
          <Pressable
            onPress={onPressBudgets}
            style={({ pressed }) => [
              styles.alertChip,
              {
                backgroundColor:
                  budgetStatus === BudgetStatus.WARNING && !theme.isDark
                    ? "#FEF3C7"
                    : budgetStatus === BudgetStatus.WARNING
                      ? "rgba(251, 191, 36, 0.14)"
                      : theme.negativeBg,
                borderColor:
                  budgetStatus === BudgetStatus.WARNING && !theme.isDark
                    ? "#F59E0B"
                    : budgetStatus === BudgetStatus.WARNING
                      ? "rgba(251, 191, 36, 0.36)"
                      : theme.negativeBorder,
              },
              pressed && { opacity: 0.78 },
            ]}
          >
            <Text
              style={[
                styles.alertChipText,
                {
                  color:
                    budgetStatus === BudgetStatus.WARNING
                      ? theme.isDark
                        ? "#FBBF24"
                        : "#B45309"
                      : theme.negative,
                },
              ]}
            >
              {budgetStatus === BudgetStatus.WARNING
                ? `Near budget${budgetPctUsed != null ? ` (${budgetPctUsed}%)` : ""}`
                : `Over budget${budgetPctUsed != null ? ` (${budgetPctUsed}%)` : ""}`}
            </Text>
          </Pressable>
        ) : onPressBudgets ? (
          <Pressable
            onPress={onPressBudgets}
            style={({ pressed }) => [
              styles.incomeChip,
              {
                backgroundColor: theme.surfaceStrong,
                borderColor: theme.border,
              },
              pressed && { opacity: 0.78 },
            ]}
          >
            <Text
              style={[styles.incomeChipText, { color: theme.textSecondary }]}
            >
              {budgetPctUsed != null && !isMasked
                ? `Budget • ${budgetPctUsed}%`
                : "Budgets"}
            </Text>
          </Pressable>
        ) : null}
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
    fontVariant: ["tabular-nums"],
  },
  heroAmountMasked: {
    letterSpacing: 1.5,
  },
  eyeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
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
  trendText: {
    fontSize: 12,
    fontWeight: "700",
  },
  incomeChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 9999,
    borderWidth: 1,
  },
  incomeChipText: {
    fontSize: 12,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  alertChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9999,
    borderWidth: 1,
  },
  alertChipText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
})
