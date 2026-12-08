import React, { useMemo, useState } from "react"
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import {
  CategoryBreakdownCard,
  type CategorySpendRow,
} from "@/components/home/CategoryBreakdownCard"
import { HeroSummary } from "@/components/home/HeroSummary"
import { MonthDropdown } from "@/components/home/MonthDropdown"
import { TransactionRow } from "@/components/home/TransactionRow"
import { GlassCard } from "@/components/ui/GlassCard"
import { SegmentedControl } from "@/components/ui/SegmentedControl"
import { useAuth } from "@/context/AuthContext"
import { useLiquidTheme } from "@/context/ThemeContext"
import { useAccounts } from "@/hooks/useAccounts"
import { useBudget } from "@/hooks/useBudget"
import { useCategories } from "@/hooks/useCategories"
import { useMonthlyMetrics } from "@/hooks/useMetrics"
import { useTransactions } from "@/hooks/useTransactions"
import type { ApiTransaction } from "@/types/api"
import { getCategoryVisual } from "@/utils/categories"
import { getMonthKey, getRecentMonthOptions } from "@/utils/format"

type TxFilter = "all" | "debit" | "credit"

interface HomeScreenProps {
  onEditTransaction: (tx: ApiTransaction) => void
  onOpenBudgets: (monthKey: string) => void
}

export function HomeScreen({
  onEditTransaction,
  onOpenBudgets,
}: HomeScreenProps) {
  const insets = useSafeAreaInsets()
  const { currency } = useAuth()
  const { theme, isMasked, toggleMasked, budgetAlertEnabled, budgetThreshold } =
    useLiquidTheme()

  const monthOptions = useMemo(() => getRecentMonthOptions(12), [])
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const now = new Date()
    return getMonthKey(now.getFullYear(), now.getMonth())
  })
  const [txFilter, setTxFilter] = useState<TxFilter>("all")
  const [highlightedCategoryId, setHighlightedCategoryId] = useState<
    string | null
  >(null)

  const metricsQuery = useMonthlyMetrics(selectedMonth)
  const budgetQuery = useBudget(selectedMonth)
  const transactionsQuery = useTransactions()
  const categoriesQuery = useCategories()
  const accountsQuery = useAccounts()

  const categories = useMemo(
    () => categoriesQuery.data ?? [],
    [categoriesQuery.data]
  )
  const accounts = useMemo(() => accountsQuery.data ?? [], [accountsQuery.data])
  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c._id, c])),
    [categories]
  )
  const accountMap = useMemo(
    () => new Map(accounts.map((a) => [a._id, a])),
    [accounts]
  )

  const totalExpense = metricsQuery.data?.current.expense ?? 0
  const totalIncome = metricsQuery.data?.current.income ?? 0
  const previousExpense = metricsQuery.data?.previousExpense ?? 0

  const summary = metricsQuery.data?.current.cashFlowSummary.summary

  const categoryRows: CategorySpendRow[] = useMemo(() => {
    const totalsByCat = new Map<string, number>()

    for (const period of summary ?? []) {
      for (const cat of period.categories ?? []) {
        totalsByCat.set(
          cat.categoryId,
          (totalsByCat.get(cat.categoryId) ?? 0) + cat.amount
        )
      }
    }

    const total = Array.from(totalsByCat.values()).reduce(
      (sum, val) => sum + val,
      0
    )

    return Array.from(totalsByCat.entries())
      .map(([categoryId, amount], index) => {
        const cat = categoryMap.get(categoryId)
        const name = cat?.name ?? "Other"
        const visual = getCategoryVisual(name, "expense", index, theme.isDark)
        return {
          categoryId,
          name,
          amount,
          pct: total > 0 ? Math.round((amount / total) * 100) : 0,
          color: visual.color,
        }
      })
      .sort((a, b) => b.amount - a.amount)
  }, [categoryMap, summary, theme.isDark])

  const filteredTransactions = useMemo(() => {
    const all = transactionsQuery.data ?? []
    return all
      .filter((tx) => {
        const d = new Date(tx.date)
        const txMonth = getMonthKey(d.getUTCFullYear(), d.getUTCMonth())
        if (txMonth !== selectedMonth) return false
        if (txFilter === "all") return true
        return tx.type === txFilter
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [selectedMonth, transactionsQuery.data, txFilter])

  const selectedMonthLabel =
    monthOptions.find((m) => m.key === selectedMonth)?.label ?? selectedMonth

  const isRefreshing =
    metricsQuery.isRefetching ||
    transactionsQuery.isRefetching ||
    budgetQuery.isRefetching

  const handleRefresh = () => {
    void Promise.all([
      metricsQuery.refetch(),
      budgetQuery.refetch(),
      transactionsQuery.refetch(),
      categoriesQuery.refetch(),
      accountsQuery.refetch(),
    ])
  }

  const budgetSummary = budgetQuery.data
  const hasServerBudgetLimit = (budgetSummary?.overall.limit ?? 0) > 0
  const budgetAlertExceeded =
    budgetAlertEnabled &&
    (hasServerBudgetLimit
      ? budgetSummary?.overall.status !== "on_track"
      : totalExpense > budgetThreshold)

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top + 8, 20),
        },
      ]}
    >
      {/* A. Fixed Header Row */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <View
            style={[styles.brandDot, { backgroundColor: theme.textPrimary }]}
          />
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            Your Monthly Expense
          </Text>
        </View>

        <MonthDropdown
          options={monthOptions}
          selectedKey={selectedMonth}
          onSelect={(nextKey) => {
            setSelectedMonth(nextKey)
            setHighlightedCategoryId(null)
          }}
        />
      </View>

      {/* B. Fixed Hero Expense Summary */}
      <HeroSummary
        totalExpense={totalExpense}
        totalIncome={totalIncome}
        previousExpense={previousExpense}
        currency={currency}
        isMasked={isMasked}
        onToggleMask={toggleMasked}
        budgetAlertExceeded={budgetAlertExceeded}
        budgetStatus={
          hasServerBudgetLimit ? budgetSummary?.overall.status : null
        }
        budgetPctUsed={
          hasServerBudgetLimit ? budgetSummary?.overall.pctUsed : null
        }
        onPressBudgets={() => onOpenBudgets(selectedMonth)}
      />

      {/* C. Fixed Category Card with Independently Scrollable Breakdown */}
      <CategoryBreakdownCard
        rows={categoryRows}
        totalExpense={totalExpense}
        currency={currency}
        isMasked={isMasked}
        highlightedCategoryId={highlightedCategoryId}
        onSelectCategory={setHighlightedCategoryId}
      />

      {/* D. Recent Transactions Section — ONLY this list scrolls */}
      <View style={styles.txSection}>
        <View style={styles.txHeader}>
          <Text
            numberOfLines={1}
            style={[styles.sectionTitle, { color: theme.textPrimary }]}
          >
            Recent Transactions
          </Text>
          <SegmentedControl
            compact
            value={txFilter}
            onChange={setTxFilter}
            options={[
              { value: "all", label: "All" },
              { value: "debit", label: "Expenses" },
              { value: "credit", label: "Income" },
            ]}
            style={styles.txSegment}
          />
        </View>

        {transactionsQuery.isLoading && !transactionsQuery.data ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator color={theme.spinnerColor} />
          </View>
        ) : (
          <FlatList
            data={filteredTransactions}
            keyExtractor={(item) => item._id}
            style={styles.txList}
            contentContainerStyle={[
              styles.txListContent,
              { paddingBottom: Math.max(insets.bottom + 94, 110) },
            ]}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handleRefresh}
                tintColor={theme.spinnerColor}
                colors={[theme.primaryBg]}
              />
            }
            ItemSeparatorComponent={() => <View style={styles.txSeparator} />}
            ListEmptyComponent={
              <GlassCard borderRadius={16} contentStyle={styles.emptyCard}>
                <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                  No{" "}
                  {txFilter === "all"
                    ? ""
                    : `${txFilter === "debit" ? "expense" : "income"} `}
                  transactions in {selectedMonthLabel}.
                </Text>
              </GlassCard>
            }
            renderItem={({ item }) => {
              const cat = categoryMap.get(item.category)
              const acc = accountMap.get(item.account)
              return (
                <TransactionRow
                  transaction={item}
                  categoryName={
                    cat?.name ?? (item.type === "credit" ? "Income" : "Expense")
                  }
                  accountName={acc?.name ?? "Account"}
                  currency={currency}
                  isMasked={isMasked}
                  onPress={() => onEditTransaction(item)}
                />
              )
            }}
          />
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 18,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  brandDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  txSection: {
    flex: 1,
    minHeight: 0,
  },
  txHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    flexShrink: 1,
    fontSize: 13.5,
    fontWeight: "700",
  },
  txSegment: {
    flexShrink: 0,
  },
  txList: {
    flex: 1,
  },
  txListContent: {
    paddingTop: 2,
  },
  txSeparator: {
    height: 10,
  },
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCard: {
    paddingVertical: 28,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 13.5,
    textAlign: "center",
  },
})
