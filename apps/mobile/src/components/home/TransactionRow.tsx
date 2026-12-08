import React from "react"
import { Pressable, StyleSheet, Text, View } from "react-native"
import {
  CurrencySymbols,
  type Currency,
} from "@finance-tracker/shared/constants/transactions"
import { CategoryIcon } from "@/components/ui/CategoryIcon"
import { GlassCard } from "@/components/ui/GlassCard"
import { useLiquidTheme } from "@/context/ThemeContext"
import type { ApiTransaction } from "@/types/api"
import { getCategoryVisual } from "@/utils/categories"
import { formatMoney, formatShortTxDate } from "@/utils/format"

interface TransactionRowProps {
  transaction: ApiTransaction
  categoryName: string
  accountName: string
  toAccountName?: string
  currency: Currency
  isMasked: boolean
  onPress: () => void
}

export function TransactionRow({
  transaction,
  categoryName,
  accountName,
  toAccountName,
  currency,
  isMasked,
  onPress,
}: TransactionRowProps) {
  const { theme } = useLiquidTheme()
  const isIncome = transaction.type === "credit"
  const isTransfer = transaction.type === "transfer"
  const visual = getCategoryVisual(
    categoryName,
    isTransfer ? "transfer" : isIncome ? "income" : "expense",
    0,
    theme.isDark
  )
  const symbol = CurrencySymbols[currency] ?? "₹"
  const prefix = isTransfer ? "⇄ " : isIncome ? "+" : "-"

  const accountSummary =
    isTransfer && toAccountName
      ? `${accountName} → ${toAccountName}`
      : accountName

  const title = transaction.description?.trim() || categoryName
  const subtitle = transaction.description?.trim()
    ? `${categoryName} • ${accountSummary}`
    : accountSummary

  const amountDisplay = isMasked
    ? `${prefix}${symbol} ••••`
    : `${prefix}${formatMoney(transaction.amount, currency, false)}`

  const amountColor = isTransfer
    ? theme.textPrimary
    : isIncome
      ? theme.positive
      : theme.negative

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [pressed && { transform: [{ scale: 0.985 }] }]}
    >
      <GlassCard borderRadius={16} contentStyle={styles.rowContent}>
        <View
          style={[
            styles.badge,
            { backgroundColor: visual.bg, borderColor: theme.border },
          ]}
        >
          <CategoryIcon iconName={visual.iconName} color={visual.color} />
        </View>

        <View style={styles.mid}>
          <Text
            numberOfLines={1}
            style={[styles.title, { color: theme.textPrimary }]}
          >
            {title}
          </Text>
          <Text
            numberOfLines={1}
            style={[styles.desc, { color: theme.textMuted }]}
          >
            {subtitle}
          </Text>
        </View>

        <View style={styles.right}>
          <Text style={[styles.amount, { color: amountColor }]}>
            {amountDisplay}
          </Text>
          <Text style={[styles.date, { color: theme.textMuted }]}>
            {formatShortTxDate(transaction.date)}
          </Text>
        </View>
      </GlassCard>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  rowContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  badge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  mid: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 14,
    fontWeight: "700",
  },
  desc: {
    marginTop: 2,
    fontSize: 11.5,
  },
  right: {
    alignItems: "flex-end",
  },
  amount: {
    fontSize: 14,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  date: {
    marginTop: 2,
    fontSize: 11,
    fontVariant: ["tabular-nums"],
  },
})
