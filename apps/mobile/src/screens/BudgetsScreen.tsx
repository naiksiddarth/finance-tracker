import React, { useEffect, useMemo, useState } from "react"
import {
  ActivityIndicator,
  BackHandler,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native"
import {
  ArrowLeft,
  Check,
  Pencil,
  SlidersHorizontal,
  X,
} from "lucide-react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import {
  BudgetBucket,
  BudgetMode,
  BudgetStatus,
  type BudgetBucket as BudgetBucketValue,
  type BudgetMode as BudgetModeValue,
  type BudgetStatus as BudgetStatusValue,
} from "@finance-tracker/shared/constants/budget"
import { CurrencySymbols } from "@finance-tracker/shared/constants/transactions"
import { ApiError } from "@/api/api-error"
import { MonthDropdown } from "@/components/home/MonthDropdown"
import { CategoryIcon } from "@/components/ui/CategoryIcon"
import { GlassCard } from "@/components/ui/GlassCard"
import { GlassPill } from "@/components/ui/GlassPill"
import { SegmentedControl } from "@/components/ui/SegmentedControl"
import { useAuth } from "@/context/AuthContext"
import { useLiquidTheme } from "@/context/ThemeContext"
import {
  useBudget,
  usePatchCategoryBudget,
  useUpsertBudget,
} from "@/hooks/useBudget"
import type { BudgetBucketSummary, CategoryBudgetRow } from "@/types/api"
import { getCategoryVisual } from "@/utils/categories"
import { formatMoney, getMonthKey, getRecentMonthOptions } from "@/utils/format"
import { triggerHaptic } from "@/utils/haptics"

type BucketFilter = "all" | BudgetBucketValue

interface BudgetsScreenProps {
  onBack: () => void
  initialMonth?: string
}

const BUCKET_META: Record<
  BudgetBucketValue,
  { label: string; shortLabel: string; helper: string }
> = {
  [BudgetBucket.NEED]: {
    label: "Needs",
    shortLabel: "Need",
    helper: "Essentials like rent, bills, groceries",
  },
  [BudgetBucket.WANT]: {
    label: "Wants",
    shortLabel: "Want",
    helper: "Lifestyle, dining, shopping, travel",
  },
  [BudgetBucket.SAVING]: {
    label: "Savings",
    shortLabel: "Saving",
    helper: "Investments, emergency fund & surplus",
  },
}

const BUCKET_ORDER: BudgetBucketValue[] = [
  BudgetBucket.NEED,
  BudgetBucket.WANT,
  BudgetBucket.SAVING,
]

function sanitizeDecimalInput(text: string): string {
  const cleaned = text.replace(/[^0-9.]/g, "")
  const firstDot = cleaned.indexOf(".")
  if (firstDot === -1) return cleaned
  return (
    cleaned.slice(0, firstDot + 1) +
    cleaned.slice(firstDot + 1).replace(/\./g, "")
  )
}

function getStatusVisual(
  status: BudgetStatusValue,
  isDark: boolean,
  theme: ReturnType<typeof useLiquidTheme>["theme"]
) {
  if (status === BudgetStatus.EXCEEDED) {
    return {
      color: theme.negative,
      bg: theme.negativeBg,
      border: theme.negativeBorder,
      label: "Exceeded",
    }
  }
  if (status === BudgetStatus.WARNING) {
    return {
      color: isDark ? "#FBBF24" : "#B45309",
      bg: isDark ? "rgba(251, 191, 36, 0.14)" : "#FEF3C7",
      border: isDark ? "rgba(251, 191, 36, 0.36)" : "#F59E0B",
      label: "Near limit",
    }
  }
  return {
    color: theme.positive,
    bg: theme.positiveBg,
    border: theme.positiveBorder,
    label: "On track",
  }
}

export function BudgetsScreen({ onBack, initialMonth }: BudgetsScreenProps) {
  const insets = useSafeAreaInsets()
  const { currency } = useAuth()
  const { theme, isMasked, showToast } = useLiquidTheme()
  const symbol = CurrencySymbols[currency] ?? "₹"

  const monthOptions = useMemo(() => getRecentMonthOptions(12), [])
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    if (initialMonth) return initialMonth
    const now = new Date()
    return getMonthKey(now.getFullYear(), now.getMonth())
  })
  const [bucketFilter, setBucketFilter] = useState<BucketFilter>("all")

  const budgetQuery = useBudget(selectedMonth)
  const upsertBudget = useUpsertBudget(selectedMonth)
  const patchCategoryBudget = usePatchCategoryBudget(selectedMonth)

  // Targets modal state
  const [targetsModalOpen, setTargetsModalOpen] = useState(false)
  const [draftMode, setDraftMode] = useState<BudgetModeValue>(
    BudgetMode.PERCENTAGE
  )
  const [draftIncomeTarget, setDraftIncomeTarget] = useState("")
  const [draftNeed, setDraftNeed] = useState("50")
  const [draftWant, setDraftWant] = useState("30")
  const [draftSaving, setDraftSaving] = useState("20")
  const [draftAlertPct, setDraftAlertPct] = useState("80")
  const [targetsError, setTargetsError] = useState<string | null>(null)

  // Category edit modal state
  const [editingCat, setEditingCat] = useState<CategoryBudgetRow | null>(null)
  const [catBucket, setCatBucket] = useState<BudgetBucketValue>(
    BudgetBucket.WANT
  )
  const [catLimitText, setCatLimitText] = useState("")
  const [catError, setCatError] = useState<string | null>(null)

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        onBack()
        return true
      }
    )
    return () => subscription.remove()
  }, [onBack])

  const summary = budgetQuery.data

  const filteredCategories = useMemo(() => {
    const list = summary?.categories ?? []
    if (bucketFilter === "all") return list
    return list.filter((row) => row.bucket === bucketFilter)
  }, [summary?.categories, bucketFilter])

  const groupedCategories = useMemo(() => {
    const groups: Record<BudgetBucketValue, CategoryBudgetRow[]> = {
      need: [],
      want: [],
      saving: [],
    }
    for (const row of filteredCategories) {
      groups[row.bucket].push(row)
    }
    return groups
  }, [filteredCategories])

  const openTargetsModal = () => {
    triggerHaptic("impact")
    if (summary) {
      setDraftMode(summary.mode)
      setDraftIncomeTarget(
        summary.monthlyIncomeTarget !== null
          ? String(summary.monthlyIncomeTarget)
          : ""
      )
      setDraftNeed(String(summary.allocations.need))
      setDraftWant(String(summary.allocations.want))
      setDraftSaving(String(summary.allocations.saving))
      setDraftAlertPct(String(summary.alertThresholdPct))
    }
    setTargetsError(null)
    setTargetsModalOpen(true)
  }

  const openCategoryModal = (row: CategoryBudgetRow) => {
    triggerHaptic("selection")
    setEditingCat(row)
    setCatBucket(row.bucket)
    setCatLimitText(row.limit !== null ? String(row.limit) : "")
    setCatError(null)
  }

  const handleSaveTargets = async () => {
    setTargetsError(null)
    const need = Number(draftNeed || 0)
    const want = Number(draftWant || 0)
    const saving = Number(draftSaving || 0)
    const alertThresholdPct = Number(draftAlertPct || 80)

    if (
      !Number.isFinite(need) ||
      !Number.isFinite(want) ||
      !Number.isFinite(saving) ||
      need < 0 ||
      want < 0 ||
      saving < 0
    ) {
      triggerHaptic("error")
      setTargetsError("Bucket values must be non-negative numbers.")
      return
    }

    if (draftMode === BudgetMode.PERCENTAGE) {
      const sum = Math.round((need + want + saving) * 100) / 100
      if (Math.abs(sum - 100) > 0.01) {
        triggerHaptic("error")
        setTargetsError(`Percentages must total 100% (currently ${sum}%).`)
        return
      }
    }

    if (
      !Number.isFinite(alertThresholdPct) ||
      alertThresholdPct < 50 ||
      alertThresholdPct > 100
    ) {
      triggerHaptic("error")
      setTargetsError("Alert threshold must be between 50% and 100%.")
      return
    }

    const trimmedIncome = draftIncomeTarget.trim()
    let monthlyIncomeTarget: number | null = null
    if (trimmedIncome.length > 0) {
      const parsed = Number(trimmedIncome)
      if (!Number.isFinite(parsed) || parsed < 0) {
        triggerHaptic("error")
        setTargetsError("Monthly income target must be a valid amount.")
        return
      }
      monthlyIncomeTarget = parsed
    }

    try {
      await upsertBudget.mutateAsync({
        mode: draftMode,
        monthlyIncomeTarget,
        allocations: { need, want, saving },
        alertThresholdPct: Math.round(alertThresholdPct),
      })
      triggerHaptic("success")
      setTargetsModalOpen(false)
      showToast("Budget plan saved")
    } catch (err) {
      triggerHaptic("error")
      setTargetsError(
        err instanceof ApiError ? err.message : "Failed to save budget plan."
      )
    }
  }

  const handleSaveCategoryBudget = async (clearLimit = false) => {
    if (!editingCat) return
    setCatError(null)

    let nextLimit: number | null = null
    if (!clearLimit) {
      const trimmed = catLimitText.trim()
      if (trimmed.length > 0) {
        const parsed = Number(trimmed)
        if (!Number.isFinite(parsed) || parsed <= 0) {
          triggerHaptic("error")
          setCatError("Monthly cap must be greater than 0.")
          return
        }
        nextLimit = parsed
      }
    }

    try {
      await patchCategoryBudget.mutateAsync({
        categoryId: editingCat.categoryId,
        bucket: catBucket,
        limit: nextLimit,
      })
      triggerHaptic("success")
      setEditingCat(null)
      showToast(`${editingCat.name} budget updated`)
    } catch (err) {
      triggerHaptic("error")
      setCatError(
        err instanceof ApiError
          ? err.message
          : "Failed to update category budget."
      )
    }
  }

  const formatAmount = (amount: number) =>
    isMasked ? `${symbol} •••••` : formatMoney(amount, currency, true)

  const renderBucketRow = (
    bucketSummary: BudgetBucketSummary,
    isSaving = false
  ) => {
    const meta = BUCKET_META[bucketSummary.bucket]
    const statusVisual = getStatusVisual(
      bucketSummary.status,
      theme.isDark,
      theme
    )
    const pct = Math.min(Math.max(bucketSummary.pctUsed, 0), 100)
    const shareText =
      summary?.mode === BudgetMode.PERCENTAGE
        ? `${bucketSummary.allocation}%`
        : "Fixed"
    const overAllocatedCaps =
      bucketSummary.target > 0 &&
      bucketSummary.allocatedCategoryCaps > bucketSummary.target

    return (
      <View
        key={bucketSummary.bucket}
        style={[
          styles.bucketItem,
          {
            borderTopColor: theme.border,
          },
        ]}
      >
        <View style={styles.bucketTopRow}>
          <View style={styles.bucketTitleWrap}>
            <Text style={[styles.bucketTitle, { color: theme.textPrimary }]}>
              {meta.label}
            </Text>
            <View
              style={[
                styles.miniBadge,
                {
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: theme.border,
                },
              ]}
            >
              <Text style={[styles.miniBadgeText, { color: theme.textMuted }]}>
                {shareText}
              </Text>
            </View>
            <View
              style={[
                styles.miniBadge,
                {
                  backgroundColor: statusVisual.bg,
                  borderColor: statusVisual.border,
                },
              ]}
            >
              <Text
                style={[styles.miniBadgeText, { color: statusVisual.color }]}
              >
                {isSaving && bucketSummary.actual >= bucketSummary.target
                  ? "Goal met"
                  : statusVisual.label}
              </Text>
            </View>
          </View>

          <Text style={[styles.bucketAmounts, { color: theme.textPrimary }]}>
            {formatAmount(bucketSummary.actual)}{" "}
            <Text style={{ color: theme.textMuted, fontWeight: "500" }}>
              / {formatAmount(bucketSummary.target)}
            </Text>
          </Text>
        </View>

        <View
          style={[
            styles.progressTrack,
            { backgroundColor: theme.surfaceSubtle },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${pct}%`,
                backgroundColor: statusVisual.color,
              },
            ]}
          />
        </View>

        {isSaving && summary ? (
          <Text style={[styles.bucketSubtle, { color: theme.textMuted }]}>
            Explicit saved: {formatAmount(summary.buckets.saving.explicitSaved)}{" "}
            • Unspent surplus:{" "}
            {formatAmount(summary.buckets.saving.unspentSurplus)}
          </Text>
        ) : overAllocatedCaps ? (
          <Text style={[styles.bucketSubtle, { color: theme.negative }]}>
            Category caps ({formatAmount(bucketSummary.allocatedCategoryCaps)})
            exceed {meta.label.toLowerCase()} target.
          </Text>
        ) : bucketSummary.allocatedCategoryCaps > 0 ? (
          <Text style={[styles.bucketSubtle, { color: theme.textMuted }]}>
            Category caps assigned:{" "}
            {formatAmount(bucketSummary.allocatedCategoryCaps)}
          </Text>
        ) : null}
      </View>
    )
  }

  const renderCategoryCard = (row: CategoryBudgetRow, index: number) => {
    const visual = getCategoryVisual(row.name, "expense", index, theme.isDark)
    const statusVisual = getStatusVisual(row.status, theme.isDark, theme)
    const hasCap = row.limit !== null && row.limit > 0
    const pct =
      row.pctUsed !== null ? Math.min(Math.max(row.pctUsed, 0), 100) : 0

    return (
      <Pressable
        key={row.categoryId}
        onPress={() => openCategoryModal(row)}
        style={({ pressed }) => [pressed && { opacity: 0.85 }]}
      >
        <GlassCard borderRadius={16} contentStyle={styles.catCard}>
          <View style={styles.catRowTop}>
            <View
              style={[
                styles.catIconWrap,
                {
                  backgroundColor: visual.bg,
                  borderColor: theme.border,
                },
              ]}
            >
              <CategoryIcon
                iconName={visual.iconName}
                color={visual.color}
                size={16}
              />
            </View>

            <View style={styles.catInfo}>
              <View style={styles.catTitleRow}>
                <Text
                  numberOfLines={1}
                  style={[styles.catName, { color: theme.textPrimary }]}
                >
                  {row.name}
                </Text>
                <View
                  style={[
                    styles.miniBadge,
                    {
                      backgroundColor: theme.surfaceSubtle,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[styles.miniBadgeText, { color: theme.textMuted }]}
                  >
                    {BUCKET_META[row.bucket].shortLabel}
                  </Text>
                </View>
              </View>

              <Text style={[styles.catMeta, { color: theme.textSecondary }]}>
                {formatAmount(row.spent)}
                {hasCap
                  ? ` of ${formatAmount(row.limit!)} (${row.pctUsed}%)`
                  : " spent • No cap"}
              </Text>
            </View>

            <View style={styles.catRight}>
              {hasCap && (
                <View
                  style={[
                    styles.miniBadge,
                    {
                      backgroundColor: statusVisual.bg,
                      borderColor: statusVisual.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.miniBadgeText,
                      { color: statusVisual.color },
                    ]}
                  >
                    {statusVisual.label}
                  </Text>
                </View>
              )}
              <Pencil size={14} color={theme.textMuted} />
            </View>
          </View>

          {hasCap && (
            <View
              style={[
                styles.catProgressTrack,
                { backgroundColor: theme.surfaceSubtle },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${pct}%`,
                    backgroundColor: statusVisual.color,
                  },
                ]}
              />
            </View>
          )}
        </GlassCard>
      </Pressable>
    )
  }

  const overallStatus = summary
    ? getStatusVisual(summary.overall.status, theme.isDark, theme)
    : null

  const draftPctSum = useMemo(() => {
    const sum =
      Number(draftNeed || 0) + Number(draftWant || 0) + Number(draftSaving || 0)
    return Math.round(sum * 100) / 100
  }, [draftNeed, draftWant, draftSaving])

  return (
    <View
      style={[styles.container, { paddingTop: Math.max(insets.top + 8, 20) }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={({ pressed }) => [
              styles.backBtn,
              {
                backgroundColor: theme.surfaceStrong,
                borderColor: theme.border,
              },
              pressed && { transform: [{ scale: 0.92 }] },
            ]}
          >
            <ArrowLeft size={19} color={theme.textPrimary} />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              {summary?.mode === BudgetMode.FIXED
                ? "Fixed Targets"
                : `${summary?.allocations.need ?? 50}/${summary?.allocations.want ?? 30}/${summary?.allocations.saving ?? 20} Rule`}
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.title, { color: theme.textPrimary }]}
            >
              Budgets
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <MonthDropdown
            options={monthOptions}
            selectedKey={selectedMonth}
            onSelect={setSelectedMonth}
          />
          <GlassPill
            onPress={openTargetsModal}
            contentStyle={styles.editPlanBtn}
          >
            <SlidersHorizontal size={14} color={theme.textPrimary} />
            <Text style={[styles.editPlanText, { color: theme.textPrimary }]}>
              Targets
            </Text>
          </GlassPill>
        </View>
      </View>

      {budgetQuery.isLoading && !summary ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={theme.spinnerColor} />
        </View>
      ) : budgetQuery.isError && !summary ? (
        <View style={styles.loadingWrap}>
          <GlassCard borderRadius={18} contentStyle={styles.errorCard}>
            <Text style={[styles.errorCardTitle, { color: theme.textPrimary }]}>
              Unable to load budgets
            </Text>
            <Text style={[styles.errorCardBody, { color: theme.textMuted }]}>
              {budgetQuery.error instanceof ApiError
                ? budgetQuery.error.message
                : "Please check your connection and pull to refresh."}
            </Text>
            <GlassPill
              onPress={() => {
                void budgetQuery.refetch()
              }}
              contentStyle={styles.retryPill}
            >
              <Text style={[styles.editPlanText, { color: theme.textPrimary }]}>
                Retry
              </Text>
            </GlassPill>
          </GlassCard>
        </View>
      ) : summary ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom + 24, 32) },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={budgetQuery.isRefetching}
              onRefresh={() => {
                void budgetQuery.refetch()
              }}
              tintColor={theme.spinnerColor}
              colors={[theme.primaryBg]}
            />
          }
        >
          {/* Overall + 50/30/20 Overview Card */}
          <GlassCard borderRadius={22} contentStyle={styles.overviewCard}>
            <View style={styles.overviewHeader}>
              <View>
                <Text
                  style={[styles.overviewEyebrow, { color: theme.textMuted }]}
                >
                  Monthly Spend vs Limit
                </Text>
                <Text
                  style={[styles.overviewAmount, { color: theme.textPrimary }]}
                >
                  {formatAmount(summary.overall.spent)}{" "}
                  <Text
                    style={[styles.overviewLimit, { color: theme.textMuted }]}
                  >
                    / {formatAmount(summary.overall.limit)}
                  </Text>
                </Text>
              </View>

              {overallStatus && (
                <View
                  style={[
                    styles.statusPill,
                    {
                      backgroundColor: overallStatus.bg,
                      borderColor: overallStatus.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusPillText,
                      { color: overallStatus.color },
                    ]}
                  >
                    {overallStatus.label} • {summary.overall.pctUsed}%
                  </Text>
                </View>
              )}
            </View>

            <View
              style={[
                styles.overallTrack,
                { backgroundColor: theme.surfaceSubtle },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(Math.max(summary.overall.pctUsed, 0), 100)}%`,
                    backgroundColor: overallStatus?.color ?? theme.positive,
                  },
                ]}
              />
            </View>

            <View style={styles.incomeMetaRow}>
              <Text style={[styles.incomeMeta, { color: theme.textMuted }]}>
                {summary.monthlyIncomeTarget !== null
                  ? `Target income: ${formatAmount(summary.monthlyIncomeTarget)} (Actual: ${formatAmount(summary.actualIncome)})`
                  : `Month income: ${formatAmount(summary.actualIncome)}`}
              </Text>
              <Text style={[styles.incomeMeta, { color: theme.textMuted }]}>
                Alert ≥ {summary.alertThresholdPct}%
              </Text>
            </View>

            {summary.mode === BudgetMode.PERCENTAGE &&
              summary.effectiveIncome === 0 && (
                <View
                  style={[
                    styles.hintBox,
                    {
                      backgroundColor: theme.surfaceSubtle,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[styles.hintText, { color: theme.textSecondary }]}
                  >
                    No income recorded for {summary.month}. Tap Targets above to
                    set a baseline monthly income or switch to Fixed mode.
                  </Text>
                </View>
              )}

            <View style={styles.bucketsWrap}>
              {renderBucketRow(summary.buckets.need)}
              {renderBucketRow(summary.buckets.want)}
              {renderBucketRow(summary.buckets.saving, true)}
            </View>
          </GlassCard>

          {/* Category Rules Header + Filter */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Categories
            </Text>
            <Text style={[styles.sectionHint, { color: theme.textMuted }]}>
              Tap any category to set cap &amp; bucket
            </Text>
          </View>

          <SegmentedControl<BucketFilter>
            compact
            equalWidth
            value={bucketFilter}
            onChange={(val) => {
              triggerHaptic("selection")
              setBucketFilter(val)
            }}
            options={[
              { value: "all", label: "All" },
              { value: BudgetBucket.NEED, label: "Needs" },
              { value: BudgetBucket.WANT, label: "Wants" },
              { value: BudgetBucket.SAVING, label: "Savings" },
            ]}
            style={styles.filterBar}
          />

          <View style={styles.categoriesList}>
            {(bucketFilter === "all" ? BUCKET_ORDER : [bucketFilter]).map(
              (bucketKey) => {
                const items = groupedCategories[bucketKey]
                if (items.length === 0) return null
                return (
                  <View key={bucketKey} style={styles.bucketGroup}>
                    <View style={styles.groupHeaderRow}>
                      <Text
                        style={[
                          styles.groupLabel,
                          { color: theme.textSecondary },
                        ]}
                      >
                        {BUCKET_META[bucketKey].label} ({items.length})
                      </Text>
                      <Text
                        style={[styles.groupSub, { color: theme.textMuted }]}
                      >
                        {BUCKET_META[bucketKey].helper}
                      </Text>
                    </View>
                    <View style={styles.groupCards}>
                      {items.map((row, idx) => renderCategoryCard(row, idx))}
                    </View>
                  </View>
                )
              }
            )}
          </View>
        </ScrollView>
      ) : null}

      {/* Edit Targets Modal */}
      <Modal
        visible={targetsModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setTargetsModalOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={[
            styles.modalOverlay,
            { backgroundColor: theme.modalBackdrop },
          ]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setTargetsModalOpen(false)}
          />
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: theme.modalSurface,
                borderColor: theme.borderStrong,
              },
            ]}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                  Budget Targets
                </Text>
                <Pressable
                  onPress={() => setTargetsModalOpen(false)}
                  hitSlop={10}
                  style={[
                    styles.closeBtn,
                    { backgroundColor: theme.surfaceStrong },
                  ]}
                >
                  <X size={16} color={theme.textSecondary} />
                </Pressable>
              </View>

              <SegmentedControl<BudgetModeValue>
                equalWidth
                value={draftMode}
                onChange={(mode) => {
                  triggerHaptic("selection")
                  setDraftMode(mode)
                  setTargetsError(null)
                }}
                options={[
                  { value: BudgetMode.PERCENTAGE, label: "50/30/20 (%)" },
                  { value: BudgetMode.FIXED, label: `Fixed (${symbol})` },
                ]}
                style={styles.modalSegment}
              />

              {draftMode === BudgetMode.PERCENTAGE && (
                <>
                  <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>
                    Monthly Income Baseline (optional)
                  </Text>
                  <TextInput
                    value={draftIncomeTarget}
                    onChangeText={(t) =>
                      setDraftIncomeTarget(sanitizeDecimalInput(t))
                    }
                    placeholder={`Leave blank to use month income (${symbol})`}
                    placeholderTextColor={theme.placeholder}
                    keyboardType="decimal-pad"
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.surfaceStrong,
                        borderColor: theme.border,
                        color: theme.textPrimary,
                      },
                    ]}
                  />
                </>
              )}

              <View style={styles.splitHeaderRow}>
                <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>
                  {draftMode === BudgetMode.PERCENTAGE
                    ? `Split Percentages (Total: ${draftPctSum}%)`
                    : `Fixed Monthly Limits (${symbol})`}
                </Text>
                {draftMode === BudgetMode.PERCENTAGE && (
                  <Pressable
                    onPress={() => {
                      triggerHaptic("selection")
                      setDraftNeed("50")
                      setDraftWant("30")
                      setDraftSaving("20")
                      setTargetsError(null)
                    }}
                  >
                    <Text
                      style={[styles.resetText, { color: theme.textPrimary }]}
                    >
                      Reset 50/30/20
                    </Text>
                  </Pressable>
                )}
              </View>

              <View style={styles.splitInputsRow}>
                <View style={styles.splitInputCol}>
                  <Text
                    style={[
                      styles.miniFieldLabel,
                      { color: theme.textSecondary },
                    ]}
                  >
                    Needs
                  </Text>
                  <TextInput
                    value={draftNeed}
                    onChangeText={(t) => setDraftNeed(sanitizeDecimalInput(t))}
                    keyboardType="decimal-pad"
                    placeholder={
                      draftMode === BudgetMode.PERCENTAGE ? "50" : "0"
                    }
                    placeholderTextColor={theme.placeholder}
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.surfaceStrong,
                        borderColor: theme.border,
                        color: theme.textPrimary,
                      },
                    ]}
                  />
                </View>

                <View style={styles.splitInputCol}>
                  <Text
                    style={[
                      styles.miniFieldLabel,
                      { color: theme.textSecondary },
                    ]}
                  >
                    Wants
                  </Text>
                  <TextInput
                    value={draftWant}
                    onChangeText={(t) => setDraftWant(sanitizeDecimalInput(t))}
                    keyboardType="decimal-pad"
                    placeholder={
                      draftMode === BudgetMode.PERCENTAGE ? "30" : "0"
                    }
                    placeholderTextColor={theme.placeholder}
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.surfaceStrong,
                        borderColor: theme.border,
                        color: theme.textPrimary,
                      },
                    ]}
                  />
                </View>

                <View style={styles.splitInputCol}>
                  <Text
                    style={[
                      styles.miniFieldLabel,
                      { color: theme.textSecondary },
                    ]}
                  >
                    Savings
                  </Text>
                  <TextInput
                    value={draftSaving}
                    onChangeText={(t) =>
                      setDraftSaving(sanitizeDecimalInput(t))
                    }
                    keyboardType="decimal-pad"
                    placeholder={
                      draftMode === BudgetMode.PERCENTAGE ? "20" : "0"
                    }
                    placeholderTextColor={theme.placeholder}
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.surfaceStrong,
                        borderColor: theme.border,
                        color: theme.textPrimary,
                      },
                    ]}
                  />
                </View>
              </View>

              <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>
                Warning Alert Threshold (50% – 100%)
              </Text>
              <TextInput
                value={draftAlertPct}
                onChangeText={(t) => setDraftAlertPct(t.replace(/[^0-9]/g, ""))}
                placeholder="80"
                placeholderTextColor={theme.placeholder}
                keyboardType="number-pad"
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.surfaceStrong,
                    borderColor: theme.border,
                    color: theme.textPrimary,
                  },
                ]}
              />

              {targetsError && (
                <Text style={[styles.errorText, { color: theme.negative }]}>
                  {targetsError}
                </Text>
              )}

              <Pressable
                disabled={upsertBudget.isPending}
                onPress={handleSaveTargets}
                style={({ pressed }) => [
                  styles.saveBtn,
                  { backgroundColor: theme.primaryBg },
                  pressed && { opacity: 0.9 },
                  upsertBudget.isPending && { opacity: 0.6 },
                ]}
              >
                {upsertBudget.isPending ? (
                  <ActivityIndicator size="small" color={theme.primaryText} />
                ) : (
                  <View style={styles.saveBtnInner}>
                    <Check size={16} color={theme.primaryText} />
                    <Text
                      style={[styles.saveBtnText, { color: theme.primaryText }]}
                    >
                      Save Plan
                    </Text>
                  </View>
                )}
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Edit Category Budget Modal */}
      <Modal
        visible={!!editingCat}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingCat(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={[
            styles.modalOverlay,
            { backgroundColor: theme.modalBackdrop },
          ]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setEditingCat(null)}
          />
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: theme.modalSurface,
                borderColor: theme.borderStrong,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <View>
                <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                  {editingCat?.name}
                </Text>
                {editingCat && (
                  <Text style={[styles.modalSub, { color: theme.textMuted }]}>
                    Spent in {summary?.month}: {formatAmount(editingCat.spent)}
                  </Text>
                )}
              </View>
              <Pressable
                onPress={() => setEditingCat(null)}
                hitSlop={10}
                style={[
                  styles.closeBtn,
                  { backgroundColor: theme.surfaceStrong },
                ]}
              >
                <X size={16} color={theme.textSecondary} />
              </Pressable>
            </View>

            <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>
              Bucket Assignment
            </Text>
            <SegmentedControl<BudgetBucketValue>
              equalWidth
              value={catBucket}
              onChange={(val) => {
                triggerHaptic("selection")
                setCatBucket(val)
              }}
              options={[
                { value: BudgetBucket.NEED, label: "Need" },
                { value: BudgetBucket.WANT, label: "Want" },
                { value: BudgetBucket.SAVING, label: "Saving" },
              ]}
              style={styles.modalSegment}
            />

            <View style={styles.splitHeaderRow}>
              <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>
                Monthly Cap ({symbol}, optional)
              </Text>
              {editingCat?.limit !== null && (
                <Pressable
                  disabled={patchCategoryBudget.isPending}
                  onPress={() => handleSaveCategoryBudget(true)}
                >
                  <Text style={[styles.resetText, { color: theme.negative }]}>
                    Clear cap
                  </Text>
                </Pressable>
              )}
            </View>

            <TextInput
              value={catLimitText}
              onChangeText={(t) => setCatLimitText(sanitizeDecimalInput(t))}
              placeholder="No monthly limit"
              placeholderTextColor={theme.placeholder}
              keyboardType="decimal-pad"
              style={[
                styles.input,
                {
                  backgroundColor: theme.surfaceStrong,
                  borderColor: theme.border,
                  color: theme.textPrimary,
                },
              ]}
            />

            {catError && (
              <Text style={[styles.errorText, { color: theme.negative }]}>
                {catError}
              </Text>
            )}

            <Pressable
              disabled={patchCategoryBudget.isPending}
              onPress={() => handleSaveCategoryBudget(false)}
              style={({ pressed }) => [
                styles.saveBtn,
                { backgroundColor: theme.primaryBg },
                pressed && { opacity: 0.9 },
                patchCategoryBudget.isPending && { opacity: 0.6 },
              ]}
            >
              {patchCategoryBudget.isPending ? (
                <ActivityIndicator size="small" color={theme.primaryText} />
              ) : (
                <View style={styles.saveBtnInner}>
                  <Check size={16} color={theme.primaryText} />
                  <Text
                    style={[styles.saveBtnText, { color: theme.primaryText }]}
                  >
                    Save Category
                  </Text>
                </View>
              )}
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 14,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 2,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  editPlanBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  editPlanText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  errorCard: {
    padding: 20,
    alignItems: "center",
    gap: 8,
  },
  errorCardTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  errorCardBody: {
    fontSize: 13,
    textAlign: "center",
  },
  retryPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginTop: 6,
  },
  scrollContent: {
    paddingTop: 2,
  },
  overviewCard: {
    padding: 16,
    marginBottom: 18,
  },
  overviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },
  overviewEyebrow: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
  },
  overviewAmount: {
    fontSize: 22,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  overviewLimit: {
    fontSize: 14,
    fontWeight: "600",
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
    borderWidth: 1,
  },
  statusPillText: {
    fontSize: 11.5,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  overallTrack: {
    height: 8,
    borderRadius: 9999,
    overflow: "hidden",
    marginTop: 12,
  },
  incomeMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  incomeMeta: {
    fontSize: 11.5,
    fontWeight: "500",
    fontVariant: ["tabular-nums"],
  },
  hintBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  hintText: {
    fontSize: 12,
    lineHeight: 17,
  },
  bucketsWrap: {
    marginTop: 12,
  },
  bucketItem: {
    borderTopWidth: 1,
    paddingTop: 12,
    marginTop: 12,
  },
  bucketTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 7,
  },
  bucketTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  bucketTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  bucketAmounts: {
    fontSize: 13,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  progressTrack: {
    height: 6,
    borderRadius: 9999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 9999,
  },
  bucketSubtle: {
    fontSize: 11.5,
    marginTop: 5,
    fontVariant: ["tabular-nums"],
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  sectionHint: {
    fontSize: 11.5,
    fontWeight: "500",
  },
  filterBar: {
    marginBottom: 14,
  },
  categoriesList: {
    gap: 16,
  },
  bucketGroup: {
    gap: 8,
  },
  groupHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 2,
  },
  groupLabel: {
    fontSize: 13,
    fontWeight: "700",
  },
  groupSub: {
    fontSize: 11,
    flexShrink: 1,
    textAlign: "right",
  },
  groupCards: {
    gap: 8,
  },
  catCard: {
    padding: 13,
  },
  catRowTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  catIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  catInfo: {
    flex: 1,
    minWidth: 0,
  },
  catTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  catName: {
    fontSize: 14.5,
    fontWeight: "700",
    flexShrink: 1,
  },
  catMeta: {
    fontSize: 12,
    marginTop: 2,
    fontVariant: ["tabular-nums"],
  },
  catRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  catProgressTrack: {
    height: 5,
    borderRadius: 9999,
    overflow: "hidden",
    marginTop: 10,
  },
  miniBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 9999,
    borderWidth: 1,
  },
  miniBadgeText: {
    fontSize: 10.5,
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  modalCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    maxHeight: "88%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  modalSub: {
    fontSize: 12.5,
    marginTop: 2,
    fontVariant: ["tabular-nums"],
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  modalSegment: {
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 6,
  },
  miniFieldLabel: {
    fontSize: 11.5,
    fontWeight: "600",
    marginBottom: 5,
  },
  splitHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  resetText: {
    fontSize: 12,
    fontWeight: "700",
  },
  splitInputsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  splitInputCol: {
    flex: 1,
  },
  input: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14.5,
    fontWeight: "600",
    marginBottom: 12,
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: "600",
    marginBottom: 10,
  },
  saveBtn: {
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  saveBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: "700",
  },
})
