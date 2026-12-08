import React, { useMemo, useState } from "react"
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native"
import { Search, SlidersHorizontal, X } from "lucide-react-native"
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
import { triggerHaptic } from "@/utils/haptics"

type TxFilter = "all" | "debit" | "credit" | "transfer"
type TxSortOrder = "newest" | "oldest" | "highest" | "lowest"

const SORT_LABELS: Record<TxSortOrder, string> = {
  newest: "Newest",
  oldest: "Oldest",
  highest: "Highest",
  lowest: "Lowest",
}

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
  const [accountFilterId, setAccountFilterId] = useState<string | null>(null)
  const [sortOrder, setSortOrder] = useState<TxSortOrder>("newest")
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterModalOpen, setFilterModalOpen] = useState(false)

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
    const q = searchQuery.trim().toLowerCase()

    return all
      .filter((tx) => {
        const d = new Date(tx.date)
        const txMonth = getMonthKey(d.getUTCFullYear(), d.getUTCMonth())
        if (txMonth !== selectedMonth) return false
        if (txFilter !== "all" && tx.type !== txFilter) return false
        if (highlightedCategoryId && tx.category !== highlightedCategoryId) {
          return false
        }
        if (
          accountFilterId &&
          tx.account !== accountFilterId &&
          tx.toAccount !== accountFilterId
        ) {
          return false
        }
        if (q.length > 0) {
          const catName = categoryMap.get(tx.category)?.name ?? ""
          const accName = accountMap.get(tx.account)?.name ?? ""
          const toAccName = tx.toAccount
            ? (accountMap.get(tx.toAccount)?.name ?? "")
            : ""
          const haystack =
            `${tx.description ?? ""} ${catName} ${accName} ${toAccName}`.toLowerCase()
          if (!haystack.includes(q)) return false
        }
        return true
      })
      .sort((a, b) => {
        if (sortOrder === "highest") return b.amount - a.amount
        if (sortOrder === "lowest") return a.amount - b.amount
        const diff = new Date(b.date).getTime() - new Date(a.date).getTime()
        return sortOrder === "oldest" ? -diff : diff
      })
  }, [
    accountFilterId,
    accountMap,
    categoryMap,
    highlightedCategoryId,
    searchQuery,
    selectedMonth,
    sortOrder,
    transactionsQuery.data,
    txFilter,
  ])

  const hasExtraFilters =
    Boolean(highlightedCategoryId) ||
    Boolean(accountFilterId) ||
    sortOrder !== "newest"

  const resetExplorerFilters = () => {
    triggerHaptic("selection")
    setHighlightedCategoryId(null)
    setAccountFilterId(null)
    setSortOrder("newest")
    setSearchQuery("")
    setTxFilter("all")
  }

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
        onSelectCategory={(categoryId) => {
          triggerHaptic("selection")
          setHighlightedCategoryId(categoryId)
        }}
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

          <View style={styles.txToolbarBtns}>
            <Pressable
              onPress={() => {
                triggerHaptic("selection")
                setSearchOpen((prev) => {
                  if (prev) setSearchQuery("")
                  return !prev
                })
              }}
              accessibilityLabel="Search transactions"
              style={({ pressed }) => [
                styles.toolIconBtn,
                {
                  backgroundColor:
                    searchOpen || searchQuery.length > 0
                      ? theme.primaryBg
                      : theme.surfaceStrong,
                  borderColor:
                    searchOpen || searchQuery.length > 0
                      ? theme.primaryBg
                      : theme.border,
                },
                pressed && { opacity: 0.78 },
              ]}
            >
              <Search
                size={14}
                color={
                  searchOpen || searchQuery.length > 0
                    ? theme.primaryText
                    : theme.textSecondary
                }
              />
            </Pressable>

            <Pressable
              onPress={() => {
                triggerHaptic("selection")
                setFilterModalOpen(true)
              }}
              accessibilityLabel="Filter and sort transactions"
              style={({ pressed }) => [
                styles.toolIconBtn,
                {
                  backgroundColor: hasExtraFilters
                    ? theme.primaryBg
                    : theme.surfaceStrong,
                  borderColor: hasExtraFilters ? theme.primaryBg : theme.border,
                },
                pressed && { opacity: 0.78 },
              ]}
            >
              <SlidersHorizontal
                size={14}
                color={
                  hasExtraFilters ? theme.primaryText : theme.textSecondary
                }
              />
            </Pressable>
          </View>
        </View>

        <SegmentedControl
          compact
          equalWidth
          value={txFilter}
          onChange={setTxFilter}
          options={[
            { value: "all", label: "All" },
            { value: "debit", label: "Expenses" },
            { value: "credit", label: "Income" },
            { value: "transfer", label: "Transfers" },
          ]}
          style={styles.txSegment}
        />

        {(searchOpen || searchQuery.length > 0) && (
          <View
            style={[
              styles.searchBar,
              {
                backgroundColor: theme.surfaceStrong,
                borderColor: theme.border,
              },
            ]}
          >
            <Search size={14} color={theme.textMuted} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search merchant, category or account..."
              placeholderTextColor={theme.placeholder}
              autoFocus={searchOpen && searchQuery.length === 0}
              style={[styles.searchInput, { color: theme.textPrimary }]}
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
                <X size={14} color={theme.textMuted} />
              </Pressable>
            )}
          </View>
        )}

        {hasExtraFilters && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.activeFiltersRow}
            style={styles.activeFiltersScroll}
          >
            {highlightedCategoryId && (
              <Pressable
                onPress={() => setHighlightedCategoryId(null)}
                style={[
                  styles.activeFilterPill,
                  {
                    backgroundColor: theme.surfaceStrong,
                    borderColor: theme.borderStrong,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.activeFilterText,
                    { color: theme.textPrimary },
                  ]}
                >
                  Category:{" "}
                  {categoryMap.get(highlightedCategoryId)?.name ?? "Selected"}
                </Text>
                <X size={12} color={theme.textMuted} />
              </Pressable>
            )}

            {accountFilterId && (
              <Pressable
                onPress={() => setAccountFilterId(null)}
                style={[
                  styles.activeFilterPill,
                  {
                    backgroundColor: theme.surfaceStrong,
                    borderColor: theme.borderStrong,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.activeFilterText,
                    { color: theme.textPrimary },
                  ]}
                >
                  Account: {accountMap.get(accountFilterId)?.name ?? "Account"}
                </Text>
                <X size={12} color={theme.textMuted} />
              </Pressable>
            )}

            {sortOrder !== "newest" && (
              <Pressable
                onPress={() => setSortOrder("newest")}
                style={[
                  styles.activeFilterPill,
                  {
                    backgroundColor: theme.surfaceStrong,
                    borderColor: theme.borderStrong,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.activeFilterText,
                    { color: theme.textPrimary },
                  ]}
                >
                  Sort: {SORT_LABELS[sortOrder]}
                </Text>
                <X size={12} color={theme.textMuted} />
              </Pressable>
            )}

            <Pressable
              onPress={resetExplorerFilters}
              style={[
                styles.activeFilterPill,
                {
                  backgroundColor: theme.negativeBg,
                  borderColor: theme.negativeBorder,
                },
              ]}
            >
              <Text
                style={[styles.activeFilterText, { color: theme.negative }]}
              >
                Clear all
              </Text>
            </Pressable>
          </ScrollView>
        )}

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
                    : txFilter === "debit"
                      ? "expense "
                      : txFilter === "credit"
                        ? "income "
                        : "transfer "}
                  transactions in {selectedMonthLabel}.
                </Text>
              </GlassCard>
            }
            renderItem={({ item }) => {
              const cat = categoryMap.get(item.category)
              const acc = accountMap.get(item.account)
              const toAcc = item.toAccount
                ? accountMap.get(item.toAccount)
                : undefined
              return (
                <TransactionRow
                  transaction={item}
                  categoryName={
                    cat?.name ??
                    (item.type === "transfer"
                      ? "Transfer"
                      : item.type === "credit"
                        ? "Income"
                        : "Expense")
                  }
                  accountName={acc?.name ?? "Account"}
                  toAccountName={toAcc?.name}
                  currency={currency}
                  isMasked={isMasked}
                  onPress={() => onEditTransaction(item)}
                />
              )
            }}
          />
        )}
      </View>

      {/* Filter & Sort Modal */}
      <Modal
        visible={filterModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setFilterModalOpen(false)}
      >
        <View
          style={[
            styles.filterBackdrop,
            { backgroundColor: theme.modalBackdrop },
          ]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setFilterModalOpen(false)}
          />
          <View
            style={[
              styles.filterModalCard,
              {
                backgroundColor: theme.modalSurface,
                borderColor: theme.borderStrong,
              },
            ]}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.filterModalHeader}>
                <Text
                  style={[
                    styles.filterModalTitle,
                    { color: theme.textPrimary },
                  ]}
                >
                  Filter &amp; Sort
                </Text>
                <Pressable
                  onPress={() => setFilterModalOpen(false)}
                  hitSlop={8}
                >
                  <X size={18} color={theme.textPrimary} />
                </Pressable>
              </View>

              <Text style={[styles.filterLabel, { color: theme.textMuted }]}>
                Sort By
              </Text>
              <View style={styles.filterChipGrid}>
                {(
                  ["newest", "oldest", "highest", "lowest"] as TxSortOrder[]
                ).map((order) => {
                  const active = sortOrder === order
                  return (
                    <Pressable
                      key={order}
                      onPress={() => {
                        triggerHaptic("selection")
                        setSortOrder(order)
                      }}
                      style={[
                        styles.filterChip,
                        active
                          ? {
                              backgroundColor: theme.primaryBg,
                              borderColor: theme.primaryBg,
                            }
                          : {
                              backgroundColor: theme.surfaceSubtle,
                              borderColor: theme.border,
                            },
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          {
                            color: active
                              ? theme.primaryText
                              : theme.textSecondary,
                          },
                        ]}
                      >
                        {SORT_LABELS[order]}
                      </Text>
                    </Pressable>
                  )
                })}
              </View>

              <Text style={[styles.filterLabel, { color: theme.textMuted }]}>
                Account
              </Text>
              <View style={styles.filterChipGrid}>
                <Pressable
                  onPress={() => {
                    triggerHaptic("selection")
                    setAccountFilterId(null)
                  }}
                  style={[
                    styles.filterChip,
                    accountFilterId === null
                      ? {
                          backgroundColor: theme.primaryBg,
                          borderColor: theme.primaryBg,
                        }
                      : {
                          backgroundColor: theme.surfaceSubtle,
                          borderColor: theme.border,
                        },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      {
                        color:
                          accountFilterId === null
                            ? theme.primaryText
                            : theme.textSecondary,
                      },
                    ]}
                  >
                    All Accounts
                  </Text>
                </Pressable>
                {accounts.map((acc) => {
                  const active = accountFilterId === acc._id
                  return (
                    <Pressable
                      key={acc._id}
                      onPress={() => {
                        triggerHaptic("selection")
                        setAccountFilterId(active ? null : acc._id)
                      }}
                      style={[
                        styles.filterChip,
                        active
                          ? {
                              backgroundColor: theme.primaryBg,
                              borderColor: theme.primaryBg,
                            }
                          : {
                              backgroundColor: theme.surfaceSubtle,
                              borderColor: theme.border,
                            },
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          {
                            color: active
                              ? theme.primaryText
                              : theme.textSecondary,
                          },
                        ]}
                      >
                        {acc.name}
                      </Text>
                    </Pressable>
                  )
                })}
              </View>

              <Text style={[styles.filterLabel, { color: theme.textMuted }]}>
                Category
              </Text>
              <View style={styles.filterChipGrid}>
                <Pressable
                  onPress={() => {
                    triggerHaptic("selection")
                    setHighlightedCategoryId(null)
                  }}
                  style={[
                    styles.filterChip,
                    highlightedCategoryId === null
                      ? {
                          backgroundColor: theme.primaryBg,
                          borderColor: theme.primaryBg,
                        }
                      : {
                          backgroundColor: theme.surfaceSubtle,
                          borderColor: theme.border,
                        },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      {
                        color:
                          highlightedCategoryId === null
                            ? theme.primaryText
                            : theme.textSecondary,
                      },
                    ]}
                  >
                    All Categories
                  </Text>
                </Pressable>
                {categories.map((cat) => {
                  const active = highlightedCategoryId === cat._id
                  return (
                    <Pressable
                      key={cat._id}
                      onPress={() => {
                        triggerHaptic("selection")
                        setHighlightedCategoryId(active ? null : cat._id)
                      }}
                      style={[
                        styles.filterChip,
                        active
                          ? {
                              backgroundColor: theme.primaryBg,
                              borderColor: theme.primaryBg,
                            }
                          : {
                              backgroundColor: theme.surfaceSubtle,
                              borderColor: theme.border,
                            },
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          {
                            color: active
                              ? theme.primaryText
                              : theme.textSecondary,
                          },
                        ]}
                      >
                        {cat.name}
                      </Text>
                    </Pressable>
                  )
                })}
              </View>

              <View style={styles.filterActionsRow}>
                <Pressable
                  onPress={() => {
                    resetExplorerFilters()
                    setFilterModalOpen(false)
                  }}
                  style={[
                    styles.filterResetBtn,
                    {
                      backgroundColor: theme.surfaceSubtle,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterActionText,
                      { color: theme.textSecondary },
                    ]}
                  >
                    Reset
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setFilterModalOpen(false)}
                  style={[
                    styles.filterDoneBtn,
                    { backgroundColor: theme.primaryBg },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterActionText,
                      { color: theme.primaryText },
                    ]}
                  >
                    Done
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    marginBottom: 8,
  },
  sectionTitle: {
    flexShrink: 1,
    fontSize: 13.5,
    fontWeight: "700",
  },
  txToolbarBtns: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  toolIconBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  txSegment: {
    marginBottom: 8,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 11,
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    paddingVertical: 0,
  },
  activeFiltersScroll: {
    flexGrow: 0,
    marginBottom: 8,
  },
  activeFiltersRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  activeFilterPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
    borderWidth: 1,
  },
  activeFilterText: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  filterBackdrop: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  filterModalCard: {
    maxHeight: "80%",
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
  },
  filterModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  filterModalTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 8,
  },
  filterChipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 9999,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: "600",
  },
  filterActionsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  filterResetBtn: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  filterDoneBtn: {
    flex: 2,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  filterActionText: {
    fontSize: 14,
    fontWeight: "700",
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
