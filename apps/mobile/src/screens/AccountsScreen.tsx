import React, { useCallback, useMemo, useState } from "react"
import {
  ActivityIndicator,
  FlatList,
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
  ArrowLeftRight,
  Banknote,
  ChevronDown,
  CreditCard,
  Eye,
  EyeOff,
  Landmark,
  Pencil,
  Plus,
  SlidersHorizontal,
  Wallet,
  X,
} from "lucide-react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import {
  AccountType,
  AccountTypeValues,
} from "@finance-tracker/shared/constants/account"
import { CurrencySymbols } from "@finance-tracker/shared/constants/transactions"
import { ApiError } from "@/api/api-error"
import { TransactionRow } from "@/components/home/TransactionRow"
import { GlassCard } from "@/components/ui/GlassCard"
import { GlassPill } from "@/components/ui/GlassPill"
import { SegmentedControl } from "@/components/ui/SegmentedControl"
import { useAuth } from "@/context/AuthContext"
import { useLiquidTheme } from "@/context/ThemeContext"
import {
  useAccounts,
  useCreateAccount,
  useUpdateAccount,
} from "@/hooks/useAccounts"
import { useCategories } from "@/hooks/useCategories"
import { useTransactions } from "@/hooks/useTransactions"
import type { Account, ApiTransaction } from "@/types/api"
import { formatMoney } from "@/utils/format"
import { triggerHaptic } from "@/utils/haptics"

type AccountFilter = "all" | AccountType
type BalanceMode = "opening" | "reconcile"
type HistoryFilter = "all" | "debit" | "credit" | "transfer"

const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  bank: "Bank",
  wallet: "Wallet",
  cash: "Cash",
  credit_card: "Credit Card",
}

const QUICK_INITIAL_AMOUNTS = [0, 5000, 25000, 100000]

function getTypeAccentColor(type: AccountType, isDark: boolean): string {
  if (isDark) {
    switch (type) {
      case "bank":
        return "#38BDF8"
      case "wallet":
        return "#A78BFA"
      case "cash":
        return "#4ADE80"
      case "credit_card":
        return "#F87171"
    }
  }

  switch (type) {
    case "bank":
      return "#0284C7"
    case "wallet":
      return "#7C3AED"
    case "cash":
      return "#15803D"
    case "credit_card":
      return "#B91C1C"
  }
}

function AccountTypeIcon({
  type,
  color,
  size = 19,
}: {
  type: AccountType
  color: string
  size?: number
}) {
  switch (type) {
    case "bank":
      return <Landmark size={size} color={color} />
    case "wallet":
      return <Wallet size={size} color={color} />
    case "cash":
      return <Banknote size={size} color={color} />
    case "credit_card":
      return <CreditCard size={size} color={color} />
  }
}

function toggleNumericSign(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed || trimmed === "0") return "-"
  if (trimmed === "-") return ""
  if (trimmed.startsWith("-")) return trimmed.slice(1)
  return `-${trimmed}`
}

function getBillingCycleStart(billingCycleDay: number, now = new Date()): Date {
  const year = now.getFullYear()
  const month = now.getMonth()
  const daysInCurrent = new Date(year, month + 1, 0).getDate()
  const currentCycleDay = Math.min(Math.max(1, billingCycleDay), daysInCurrent)

  if (now.getDate() >= currentCycleDay) {
    return new Date(year, month, currentCycleDay, 0, 0, 0, 0)
  }

  const prevMonth = month === 0 ? 11 : month - 1
  const prevYear = month === 0 ? year - 1 : year
  const daysInPrev = new Date(prevYear, prevMonth + 1, 0).getDate()
  const prevCycleDay = Math.min(Math.max(1, billingCycleDay), daysInPrev)
  return new Date(prevYear, prevMonth, prevCycleDay, 0, 0, 0, 0)
}

function getDaysUntilDue(paymentDueDay: number, now = new Date()): number {
  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0
  )
  const year = todayStart.getFullYear()
  const month = todayStart.getMonth()
  const daysInCurrent = new Date(year, month + 1, 0).getDate()
  const dueCurrent = new Date(
    year,
    month,
    Math.min(Math.max(1, paymentDueDay), daysInCurrent),
    0,
    0,
    0,
    0
  )

  if (dueCurrent.getTime() >= todayStart.getTime()) {
    return Math.round(
      (dueCurrent.getTime() - todayStart.getTime()) / 86_400_000
    )
  }

  const nextMonth = month === 11 ? 0 : month + 1
  const nextYear = month === 11 ? year + 1 : year
  const daysInNext = new Date(nextYear, nextMonth + 1, 0).getDate()
  const dueNext = new Date(
    nextYear,
    nextMonth,
    Math.min(Math.max(1, paymentDueDay), daysInNext),
    0,
    0,
    0,
    0
  )
  return Math.round((dueNext.getTime() - todayStart.getTime()) / 86_400_000)
}

function formatShortDayMonth(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })
}

interface AccountsScreenProps {
  onOpenTransfer?: (preset?: {
    accountId?: string
    toAccountId?: string
  }) => void
  onEditTransaction?: (tx: ApiTransaction) => void
}

export function AccountsScreen({
  onOpenTransfer,
  onEditTransaction,
}: AccountsScreenProps) {
  const insets = useSafeAreaInsets()
  const { currency } = useAuth()
  const { theme, isMasked, toggleMasked, showToast } = useLiquidTheme()
  const symbol = CurrencySymbols[currency] ?? "₹"

  const accountsQuery = useAccounts()
  const transactionsQuery = useTransactions()
  const categoriesQuery = useCategories()
  const createAccount = useCreateAccount()
  const updateAccount = useUpdateAccount()

  const accounts = useMemo(() => accountsQuery.data ?? [], [accountsQuery.data])
  const transactions = useMemo(
    () => transactionsQuery.data ?? [],
    [transactionsQuery.data]
  )
  const categories = useMemo(
    () => categoriesQuery.data ?? [],
    [categoriesQuery.data]
  )
  const accountMap = useMemo(
    () => new Map(accounts.map((a) => [a._id, a])),
    [accounts]
  )
  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c._id, c])),
    [categories]
  )

  const [filter, setFilter] = useState<AccountFilter>("all")
  const [showArchived, setShowArchived] = useState(false)
  const [historyAccount, setHistoryAccount] = useState<Account | null>(null)
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>("all")

  // Add / Edit account modal state
  const [accountModalOpen, setAccountModalOpen] = useState(false)
  const [editingAccount, setEditingAccount] = useState<Account | null>(null)
  const [accountName, setAccountName] = useState("")
  const [accountType, setAccountType] = useState<AccountType>(AccountType.BANK)
  const [initialBalanceText, setInitialBalanceText] = useState("0")
  const [issuer, setIssuer] = useState("")
  const [creditLimitText, setCreditLimitText] = useState("")
  const [billingCycleDayText, setBillingCycleDayText] = useState("")
  const [dueDayText, setDueDayText] = useState("")
  const [accountFormError, setAccountFormError] = useState<string | null>(null)

  // Set Initial Balance modal state
  const [initialModalAccount, setInitialModalAccount] =
    useState<Account | null>(null)
  const [balanceMode, setBalanceMode] = useState<BalanceMode>("opening")
  const [balanceInputText, setBalanceInputText] = useState("0")
  const [balanceFormError, setBalanceFormError] = useState<string | null>(null)

  const statsByAccountId = useMemo(() => {
    const map = new Map<string, { activityDelta: number; txCount: number }>()
    for (const tx of transactions) {
      const current = map.get(tx.account) ?? { activityDelta: 0, txCount: 0 }
      const signed = tx.type === "credit" ? tx.amount : -tx.amount
      map.set(tx.account, {
        activityDelta: current.activityDelta + signed,
        txCount: current.txCount + 1,
      })

      if (tx.type === "transfer" && tx.toAccount) {
        const dest = map.get(tx.toAccount) ?? { activityDelta: 0, txCount: 0 }
        map.set(tx.toAccount, {
          activityDelta: dest.activityDelta + tx.amount,
          txCount: dest.txCount + 1,
        })
      }
    }
    return map
  }, [transactions])

  const activeAccounts = useMemo(
    () => accounts.filter((acc) => !acc.isArchived),
    [accounts]
  )
  const archivedAccounts = useMemo(
    () => accounts.filter((acc) => Boolean(acc.isArchived)),
    [accounts]
  )

  const summary = useMemo(() => {
    let netWorth = 0
    let liquidTotal = 0
    let creditDue = 0
    const byType: Record<AccountType, number> = {
      bank: 0,
      wallet: 0,
      cash: 0,
      credit_card: 0,
    }

    for (const acc of activeAccounts) {
      netWorth += acc.balance
      if (acc.type === "credit_card") {
        if (acc.balance < 0) {
          creditDue += Math.abs(acc.balance)
        } else {
          liquidTotal += acc.balance
        }
      } else {
        liquidTotal += acc.balance
      }
      byType[acc.type] += Math.max(0, acc.balance)
    }

    const positiveTotal = Object.values(byType).reduce((sum, v) => sum + v, 0)
    const allocation = AccountTypeValues.filter((t) => byType[t] > 0).map(
      (type) => ({
        type,
        label: ACCOUNT_TYPE_LABELS[type],
        amount: byType[type],
        pct:
          positiveTotal > 0
            ? Math.round((byType[type] / positiveTotal) * 100)
            : 0,
        color: getTypeAccentColor(type, theme.isDark),
      })
    )

    return {
      netWorth,
      liquidTotal,
      creditDue,
      allocation,
    }
  }, [activeAccounts, theme.isDark])

  const filteredAccounts = useMemo(() => {
    if (filter === "all") return activeAccounts
    return activeAccounts.filter((acc) => acc.type === filter)
  }, [activeAccounts, filter])

  const isRefreshing =
    accountsQuery.isRefetching || transactionsQuery.isRefetching
  const isAccountBusy = createAccount.isPending || updateAccount.isPending

  const handleRefresh = () => {
    void Promise.all([accountsQuery.refetch(), transactionsQuery.refetch()])
  }

  const getInitialValue = useCallback(
    (acc: Account) => {
      const stats = statsByAccountId.get(acc._id)
      return acc.initialBalance ?? acc.balance - (stats?.activityDelta ?? 0)
    },
    [statsByAccountId]
  )

  const openAddModal = () => {
    triggerHaptic("impact")
    setEditingAccount(null)
    setAccountName("")
    setAccountType(filter === "all" ? AccountType.BANK : filter)
    setInitialBalanceText("0")
    setIssuer("")
    setCreditLimitText("")
    setBillingCycleDayText("")
    setDueDayText("")
    setAccountFormError(null)
    setAccountModalOpen(true)
  }

  const openEditModal = (acc: Account) => {
    setEditingAccount(acc)
    setAccountName(acc.name)
    setAccountType(acc.type)
    setInitialBalanceText(String(getInitialValue(acc)))
    setIssuer(acc.creditCardDetails?.issuer ?? "")
    setCreditLimitText(
      acc.creditCardDetails?.creditLimit
        ? String(acc.creditCardDetails.creditLimit)
        : ""
    )
    setBillingCycleDayText(
      acc.creditCardDetails?.billingCycleDay
        ? String(acc.creditCardDetails.billingCycleDay)
        : ""
    )
    setDueDayText(
      acc.creditCardDetails?.paymentDueDay
        ? String(acc.creditCardDetails.paymentDueDay)
        : ""
    )
    setAccountFormError(null)
    setAccountModalOpen(true)
  }

  const closeAccountModal = () => {
    if (isAccountBusy) return
    setAccountModalOpen(false)
    setEditingAccount(null)
  }

  const openInitialBalanceModal = (acc: Account) => {
    setInitialModalAccount(acc)
    setBalanceMode("opening")
    setBalanceInputText(String(getInitialValue(acc)))
    setBalanceFormError(null)
  }

  const closeInitialBalanceModal = () => {
    if (updateAccount.isPending) return
    setInitialModalAccount(null)
    setBalanceFormError(null)
  }

  const handleBalanceModeChange = (nextMode: BalanceMode) => {
    if (!initialModalAccount || nextMode === balanceMode) return
    const currentInitial = getInitialValue(initialModalAccount)
    const activityFromBalance = initialModalAccount.balance - currentInitial
    const parsed = Number(balanceInputText)
    const numericVal = Number.isFinite(parsed) ? parsed : 0

    if (nextMode === "reconcile") {
      setBalanceInputText(String(numericVal + activityFromBalance))
    } else {
      setBalanceInputText(String(numericVal - activityFromBalance))
    }
    setBalanceMode(nextMode)
    setBalanceFormError(null)
  }

  const handleSaveInitialBalance = async () => {
    if (!initialModalAccount) return
    const parsed = Number(balanceInputText)
    if (!Number.isFinite(parsed)) {
      triggerHaptic("error")
      setBalanceFormError("Enter a valid numeric balance.")
      return
    }

    const currentInitial = getInitialValue(initialModalAccount)
    const activityFromBalance = initialModalAccount.balance - currentInitial
    const nextInitial =
      balanceMode === "reconcile" ? parsed - activityFromBalance : parsed

    setBalanceFormError(null)
    try {
      await updateAccount.mutateAsync({
        accountId: initialModalAccount._id,
        initialBalance: nextInitial,
      })
      const savedName = initialModalAccount.name
      setInitialModalAccount(null)
      triggerHaptic("success")
      showToast(
        `Initial balance for "${savedName}" set to ${formatMoney(nextInitial, initialModalAccount.currency, false)}`
      )
    } catch (err) {
      triggerHaptic("error")
      setBalanceFormError(
        err instanceof ApiError
          ? err.getFriendlyMessage()
          : "Could not update initial balance."
      )
    }
  }

  const handleSaveAccount = async () => {
    const trimmedName = accountName.trim()
    if (!trimmedName) {
      triggerHaptic("error")
      setAccountFormError("Please enter an account name.")
      return
    }

    const parsedInitial = Number(initialBalanceText)
    if (!Number.isFinite(parsedInitial)) {
      triggerHaptic("error")
      setAccountFormError("Enter a valid numeric initial balance.")
      return
    }

    setAccountFormError(null)
    const isCredit = accountType === AccountType.CREDIT_CARD
    const parsedLimit = Number(creditLimitText)
    const parsedCycleDay = parseInt(billingCycleDayText, 10)
    const parsedDueDay = parseInt(dueDayText, 10)

    if (
      isCredit &&
      billingCycleDayText.trim().length > 0 &&
      (!Number.isFinite(parsedCycleDay) ||
        parsedCycleDay < 1 ||
        parsedCycleDay > 31)
    ) {
      triggerHaptic("error")
      setAccountFormError("Billing cycle day must be between 1 and 31.")
      return
    }

    if (
      isCredit &&
      dueDayText.trim().length > 0 &&
      (!Number.isFinite(parsedDueDay) || parsedDueDay < 1 || parsedDueDay > 31)
    ) {
      triggerHaptic("error")
      setAccountFormError("Payment due day must be between 1 and 31.")
      return
    }

    const creditCardDetails = isCredit
      ? {
          ...(issuer.trim() ? { issuer: issuer.trim() } : {}),
          ...(Number.isFinite(parsedLimit) && parsedLimit > 0
            ? { creditLimit: parsedLimit }
            : {}),
          ...(Number.isFinite(parsedCycleDay) &&
          parsedCycleDay >= 1 &&
          parsedCycleDay <= 31
            ? { billingCycleDay: parsedCycleDay }
            : {}),
          ...(Number.isFinite(parsedDueDay) &&
          parsedDueDay >= 1 &&
          parsedDueDay <= 31
            ? { paymentDueDay: parsedDueDay }
            : {}),
        }
      : undefined

    try {
      if (editingAccount) {
        await updateAccount.mutateAsync({
          accountId: editingAccount._id,
          name: trimmedName,
          type: accountType,
          initialBalance: parsedInitial,
          ...(creditCardDetails && Object.keys(creditCardDetails).length > 0
            ? { creditCardDetails }
            : {}),
        })
        setAccountModalOpen(false)
        setEditingAccount(null)
        triggerHaptic("success")
        showToast(`Updated "${trimmedName}"`)
      } else {
        const created = await createAccount.mutateAsync({
          name: trimmedName,
          type: accountType,
          currency,
          ...(creditCardDetails && Object.keys(creditCardDetails).length > 0
            ? { creditCardDetails }
            : {}),
        })
        if (parsedInitial !== 0) {
          await updateAccount.mutateAsync({
            accountId: created._id,
            initialBalance: parsedInitial,
          })
        }
        setAccountModalOpen(false)
        triggerHaptic("success")
        showToast(`Added "${trimmedName}" account`)
      }
    } catch (err) {
      triggerHaptic("error")
      setAccountFormError(
        err instanceof ApiError
          ? err.getFriendlyMessage()
          : "Could not save account."
      )
    }
  }

  const handleToggleArchive = async (acc: Account) => {
    try {
      const nextArchived = !acc.isArchived
      await updateAccount.mutateAsync({
        accountId: acc._id,
        isArchived: nextArchived,
      })
      if (editingAccount?._id === acc._id) {
        setAccountModalOpen(false)
        setEditingAccount(null)
      }
      triggerHaptic("success")
      showToast(
        nextArchived ? `Archived "${acc.name}"` : `Restored "${acc.name}"`
      )
    } catch (err) {
      triggerHaptic("error")
      const msg =
        err instanceof ApiError
          ? err.getFriendlyMessage()
          : "Could not update account status."
      if (accountModalOpen) {
        setAccountFormError(msg)
      } else {
        showToast(msg)
      }
    }
  }

  const renderAccountCard = (acc: Account) => {
    const stats = statsByAccountId.get(acc._id) ?? {
      activityDelta: 0,
      txCount: 0,
    }
    const initialBalance = getInitialValue(acc)
    const accentColor = getTypeAccentColor(acc.type, theme.isDark)
    const isCredit = acc.type === "credit_card"
    const creditLimit = acc.creditCardDetails?.creditLimit ?? 0
    const billingCycleDay = acc.creditCardDetails?.billingCycleDay
    const dueDay = acc.creditCardDetails?.paymentDueDay
    const issuerName = acc.creditCardDetails?.issuer?.trim()

    const usedAmount = Math.max(0, -acc.balance)
    const usedPct =
      creditLimit > 0
        ? Math.min(100, Math.round((usedAmount / creditLimit) * 100))
        : 0
    const availableCredit = Math.max(0, creditLimit - usedAmount)

    const cycleStart =
      isCredit && billingCycleDay ? getBillingCycleStart(billingCycleDay) : null
    const cycleSpend = cycleStart
      ? transactions.reduce((sum, tx) => {
          if (tx.account === acc._id && tx.type === "debit") {
            const d = new Date(tx.date)
            if (d.getTime() >= cycleStart.getTime()) {
              return sum + tx.amount
            }
          }
          return sum
        }, 0)
      : null
    const daysUntilDue = isCredit && dueDay ? getDaysUntilDue(dueDay) : null
    const isDueSoon = daysUntilDue !== null && daysUntilDue <= 5

    const deltaSign =
      stats.activityDelta > 0 ? "+" : stats.activityDelta < 0 ? "-" : ""
    const activityText = isMasked
      ? `${symbol} •••`
      : `${deltaSign}${formatMoney(Math.abs(stats.activityDelta), acc.currency, false)}`

    return (
      <GlassCard
        key={acc._id}
        borderRadius={20}
        style={acc.isArchived ? styles.archivedCard : undefined}
        contentStyle={styles.accountCardContent}
      >
        <Pressable
          onPress={() => {
            triggerHaptic("selection")
            setHistoryFilter("all")
            setHistoryAccount(acc)
          }}
          style={({ pressed }) => [pressed && { opacity: 0.85 }]}
        >
          <View style={styles.accountTopRow}>
            <View
              style={[
                styles.accountBadge,
                {
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: theme.border,
                },
              ]}
            >
              <AccountTypeIcon type={acc.type} color={accentColor} />
            </View>

            <View style={styles.accountInfo}>
              <View style={styles.accountTitleRow}>
                <Text
                  numberOfLines={1}
                  style={[styles.accountName, { color: theme.textPrimary }]}
                >
                  {acc.name}
                </Text>
                <View
                  style={[
                    styles.typePill,
                    {
                      backgroundColor: theme.surfaceSubtle,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.typePillText,
                      { color: theme.textSecondary },
                    ]}
                  >
                    {ACCOUNT_TYPE_LABELS[acc.type]}
                  </Text>
                </View>
              </View>

              {issuerName ? (
                <Text
                  numberOfLines={1}
                  style={[styles.issuerText, { color: theme.textMuted }]}
                >
                  {issuerName}
                </Text>
              ) : null}

              <View style={styles.submetaRow}>
                <Text style={[styles.initialText, { color: theme.textMuted }]}>
                  Initial:{" "}
                  {isMasked
                    ? `${symbol} ••••`
                    : formatMoney(initialBalance, acc.currency, false)}
                </Text>
                <View
                  style={[
                    styles.deltaPill,
                    {
                      backgroundColor:
                        stats.activityDelta > 0
                          ? theme.positiveBg
                          : stats.activityDelta < 0
                            ? theme.negativeBg
                            : theme.surfaceSubtle,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.deltaText,
                      {
                        color:
                          stats.activityDelta > 0
                            ? theme.positive
                            : stats.activityDelta < 0
                              ? theme.negative
                              : theme.textMuted,
                      },
                    ]}
                  >
                    Activity {activityText}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.balanceCol}>
              <Text
                style={[
                  styles.accountBalance,
                  {
                    color:
                      acc.balance < 0
                        ? theme.negative
                        : isCredit
                          ? theme.textPrimary
                          : acc.balance > 0
                            ? theme.positive
                            : theme.textPrimary,
                  },
                ]}
              >
                {isMasked
                  ? `${symbol} •••••`
                  : formatMoney(acc.balance, acc.currency, true)}
              </Text>
              <Text style={[styles.txCountText, { color: theme.textMuted }]}>
                {stats.txCount} {stats.txCount === 1 ? "txn" : "txns"}
              </Text>
            </View>
          </View>
        </Pressable>

        {isCredit && (creditLimit > 0 || cycleStart !== null || dueDay) && (
          <View
            style={[
              styles.utilizationBox,
              {
                backgroundColor: theme.surfaceSubtle,
                borderColor: theme.border,
              },
            ]}
          >
            {creditLimit > 0 && (
              <>
                <View style={styles.utilizationMeta}>
                  <Text
                    style={[styles.utilizationText, { color: theme.textMuted }]}
                  >
                    Used{" "}
                    {isMasked
                      ? `${symbol} •••`
                      : formatMoney(usedAmount, acc.currency, false)}{" "}
                    ({usedPct}%)
                  </Text>
                  <Text
                    style={[styles.utilizationText, { color: theme.textMuted }]}
                  >
                    Avail{" "}
                    {isMasked
                      ? `${symbol} •••`
                      : formatMoney(availableCredit, acc.currency, false)}
                  </Text>
                </View>
                <View
                  style={[
                    styles.utilizationTrack,
                    { backgroundColor: theme.border },
                  ]}
                >
                  <View
                    style={[
                      styles.utilizationFill,
                      {
                        width: `${usedPct}%`,
                        backgroundColor: accentColor,
                      },
                    ]}
                  />
                </View>
              </>
            )}

            {(cycleStart !== null || daysUntilDue !== null) && (
              <View style={styles.cycleInsightsRow}>
                {cycleStart !== null && cycleSpend !== null ? (
                  <Text
                    style={[
                      styles.utilizationText,
                      { color: theme.textSecondary },
                    ]}
                  >
                    Cycle (since {formatShortDayMonth(cycleStart)}):{" "}
                    {isMasked
                      ? `${symbol} •••`
                      : formatMoney(cycleSpend, acc.currency, false)}
                  </Text>
                ) : (
                  <Text
                    style={[styles.utilizationText, { color: theme.textMuted }]}
                  >
                    Due day {dueDay}
                  </Text>
                )}

                {daysUntilDue !== null && (
                  <View
                    style={[
                      styles.dueBadge,
                      {
                        backgroundColor: isDueSoon
                          ? theme.negativeBg
                          : theme.surfaceStrong,
                        borderColor: isDueSoon
                          ? theme.negativeBorder
                          : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dueBadgeText,
                        {
                          color: isDueSoon
                            ? theme.negative
                            : theme.textSecondary,
                        },
                      ]}
                    >
                      {daysUntilDue === 0
                        ? "Due today"
                        : `Due in ${daysUntilDue}d`}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>
        )}

        <View style={[styles.actionsStrip, { borderTopColor: theme.border }]}>
          <View style={styles.actionBtnGroup}>
            <Pressable
              onPress={() => openInitialBalanceModal(acc)}
              style={({ pressed }) => [
                styles.actionChip,
                {
                  backgroundColor: theme.positiveBg,
                  borderColor: theme.positiveBorder,
                },
                pressed && { opacity: 0.75 },
              ]}
            >
              <SlidersHorizontal size={12} color={theme.positive} />
              <Text style={[styles.actionChipText, { color: theme.positive }]}>
                Set Initial Balance
              </Text>
            </Pressable>

            <Pressable
              onPress={() => openEditModal(acc)}
              style={({ pressed }) => [
                styles.actionChip,
                {
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: theme.border,
                },
                pressed && { opacity: 0.75 },
              ]}
            >
              <Pencil size={12} color={theme.textSecondary} />
              <Text
                style={[styles.actionChipText, { color: theme.textSecondary }]}
              >
                Edit
              </Text>
            </Pressable>

            {onOpenTransfer &&
              !acc.isArchived &&
              isCredit &&
              acc.balance < 0 &&
              activeAccounts.some(
                (other) =>
                  other._id !== acc._id && other.currency === acc.currency
              ) && (
                <Pressable
                  onPress={() => {
                    triggerHaptic("impact")
                    const source =
                      activeAccounts.find(
                        (other) =>
                          other._id !== acc._id &&
                          other.type !== AccountType.CREDIT_CARD &&
                          other.currency === acc.currency
                      ) ??
                      activeAccounts.find(
                        (other) =>
                          other._id !== acc._id &&
                          other.currency === acc.currency
                      )
                    onOpenTransfer({
                      accountId: source?._id,
                      toAccountId: acc._id,
                    })
                  }}
                  style={({ pressed }) => [
                    styles.actionChip,
                    {
                      backgroundColor: theme.surfaceSubtle,
                      borderColor: theme.borderStrong,
                    },
                    pressed && { opacity: 0.75 },
                  ]}
                >
                  <ArrowLeftRight size={12} color={theme.textPrimary} />
                  <Text
                    style={[
                      styles.actionChipText,
                      { color: theme.textPrimary },
                    ]}
                  >
                    Pay Card
                  </Text>
                </Pressable>
              )}
          </View>

          {acc.isArchived && (
            <Pressable
              onPress={() => void handleToggleArchive(acc)}
              disabled={updateAccount.isPending}
              style={({ pressed }) => [
                styles.actionChip,
                {
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: theme.border,
                },
                pressed && { opacity: 0.75 },
              ]}
            >
              <Text
                style={[styles.actionChipText, { color: theme.textSecondary }]}
              >
                Restore
              </Text>
            </Pressable>
          )}
        </View>
      </GlassCard>
    )
  }

  // Live previews for modals
  const editingPreview = useMemo(() => {
    if (!editingAccount) return null
    const currentInitial = getInitialValue(editingAccount)
    const activityFromBalance = editingAccount.balance - currentInitial
    const parsed = Number(initialBalanceText)
    const nextInitial = Number.isFinite(parsed) ? parsed : currentInitial
    const nextCurrent = editingAccount.balance + (nextInitial - currentInitial)
    return { nextInitial, activityFromBalance, nextCurrent }
  }, [editingAccount, getInitialValue, initialBalanceText])

  const initialModalPreview = useMemo(() => {
    if (!initialModalAccount) return null
    const currentInitial = getInitialValue(initialModalAccount)
    const activityFromBalance = initialModalAccount.balance - currentInitial
    const txCount = statsByAccountId.get(initialModalAccount._id)?.txCount ?? 0
    const parsed = Number(balanceInputText)
    const entered = Number.isFinite(parsed) ? parsed : 0

    const nextInitial =
      balanceMode === "reconcile" ? entered - activityFromBalance : entered
    const nextCurrent =
      balanceMode === "reconcile"
        ? entered
        : initialModalAccount.balance + (entered - currentInitial)

    return {
      nextInitial,
      activityFromBalance,
      nextCurrent,
      txCount,
    }
  }, [
    balanceInputText,
    balanceMode,
    getInitialValue,
    initialModalAccount,
    statsByAccountId,
  ])

  const historyTransactions = useMemo(() => {
    if (!historyAccount) return []
    return transactions
      .filter((tx) => {
        const involvesAccount =
          tx.account === historyAccount._id ||
          tx.toAccount === historyAccount._id
        if (!involvesAccount) return false
        if (historyFilter === "all") return true
        return tx.type === historyFilter
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [historyAccount, historyFilter, transactions])

  const canArchiveEditing =
    editingAccount !== null &&
    (Boolean(editingAccount.isArchived) || activeAccounts.length > 1)

  return (
    <View
      style={[styles.container, { paddingTop: Math.max(insets.top + 8, 20) }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Balances &amp; Liquidity
          </Text>
          <Text style={[styles.title, { color: theme.textPrimary }]}>
            Accounts
          </Text>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            onPress={toggleMasked}
            accessibilityRole="button"
            accessibilityLabel={
              isMasked ? "Show account balances" : "Hide account balances"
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

          {onOpenTransfer && activeAccounts.length >= 2 && (
            <GlassPill
              onPress={() => {
                triggerHaptic("impact")
                onOpenTransfer()
              }}
              contentStyle={styles.addBtnContent}
            >
              <ArrowLeftRight
                size={14}
                color={theme.textPrimary}
                strokeWidth={2.2}
              />
              <Text style={[styles.addBtnText, { color: theme.textPrimary }]}>
                Transfer
              </Text>
            </GlassPill>
          )}

          <GlassPill onPress={openAddModal} contentStyle={styles.addBtnContent}>
            <Plus size={14} color={theme.textPrimary} strokeWidth={2.5} />
            <Text style={[styles.addBtnText, { color: theme.textPrimary }]}>
              Add
            </Text>
          </GlassPill>
        </View>
      </View>

      <FlatList
        data={filteredAccounts}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          gap: 11,
          paddingBottom: Math.max(insets.bottom + 94, 110),
        }}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={theme.spinnerColor}
            colors={[theme.primaryBg]}
          />
        }
        ListHeaderComponent={
          <View style={styles.listHeaderWrap}>
            {/* Total Net Balance Summary Card */}
            <GlassCard
              style={styles.summaryCard}
              contentStyle={styles.summaryContent}
            >
              <View style={styles.summaryTop}>
                <Text style={[styles.mutedCaption, { color: theme.textMuted }]}>
                  Total Net Balance
                </Text>
                <GlassPill contentStyle={styles.countPillContent}>
                  <Text
                    style={[
                      styles.countPillText,
                      { color: theme.textSecondary },
                    ]}
                  >
                    {activeAccounts.length} active
                  </Text>
                </GlassPill>
              </View>

              <Text style={[styles.netWorthText, { color: theme.textPrimary }]}>
                {isMasked
                  ? `${symbol} ••••••`
                  : formatMoney(summary.netWorth, currency, true)}
              </Text>

              <View style={styles.metricsRow}>
                <View
                  style={[
                    styles.metricBox,
                    {
                      backgroundColor: theme.surfaceSubtle,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.metricDot,
                      { backgroundColor: theme.positive },
                    ]}
                  />
                  <Text
                    style={[styles.metricLabel, { color: theme.textMuted }]}
                  >
                    Liquid
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[styles.metricValue, { color: theme.textPrimary }]}
                  >
                    {isMasked
                      ? `${symbol} •••••`
                      : formatMoney(summary.liquidTotal, currency, false)}
                  </Text>
                </View>

                <View
                  style={[
                    styles.metricBox,
                    {
                      backgroundColor: theme.surfaceSubtle,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.metricDot,
                      { backgroundColor: theme.negative },
                    ]}
                  />
                  <Text
                    style={[styles.metricLabel, { color: theme.textMuted }]}
                  >
                    Credit Due
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[styles.metricValue, { color: theme.textPrimary }]}
                  >
                    {isMasked
                      ? `${symbol} ••••`
                      : formatMoney(summary.creditDue, currency, false)}
                  </Text>
                </View>
              </View>

              {/* Asset Allocation Bar */}
              <View style={styles.allocationWrap}>
                <View
                  style={[
                    styles.allocationTrack,
                    { backgroundColor: theme.surfaceSubtle },
                  ]}
                >
                  {summary.allocation.map((item) => (
                    <View
                      key={item.type}
                      style={[
                        styles.allocationSeg,
                        {
                          flex: Math.max(item.amount, 1),
                          backgroundColor: item.color,
                        },
                      ]}
                    />
                  ))}
                </View>

                <View style={styles.allocationLegend}>
                  {summary.allocation.length > 0 ? (
                    summary.allocation.map((item) => (
                      <View key={item.type} style={styles.legendItem}>
                        <View
                          style={[
                            styles.legendDot,
                            { backgroundColor: item.color },
                          ]}
                        />
                        <Text
                          style={[
                            styles.legendText,
                            { color: theme.textSecondary },
                          ]}
                        >
                          {item.label} {item.pct}%
                        </Text>
                      </View>
                    ))
                  ) : (
                    <Text
                      style={[styles.mutedCaption, { color: theme.textMuted }]}
                    >
                      No positive asset balance yet
                    </Text>
                  )}
                </View>
              </View>
            </GlassCard>

            {/* Account Type Filter */}
            <SegmentedControl<AccountFilter>
              compact
              equalWidth
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All" },
                { value: AccountType.BANK, label: "Bank" },
                { value: AccountType.WALLET, label: "Wallet" },
                { value: AccountType.CASH, label: "Cash" },
                { value: AccountType.CREDIT_CARD, label: "Card" },
              ]}
            />
          </View>
        }
        ListEmptyComponent={
          accountsQuery.isLoading && !accountsQuery.data ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator color={theme.spinnerColor} />
            </View>
          ) : (
            <GlassCard borderRadius={18} contentStyle={styles.emptyCard}>
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                No{" "}
                {filter === "all"
                  ? "active"
                  : ACCOUNT_TYPE_LABELS[filter].toLowerCase()}{" "}
                accounts yet. Tap + Add to create one.
              </Text>
            </GlassCard>
          )
        }
        ListFooterComponent={
          archivedAccounts.length > 0 ? (
            <View style={styles.archivedSection}>
              <Pressable
                onPress={() => setShowArchived((prev) => !prev)}
                style={[
                  styles.archivedToggle,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.archivedToggleText,
                    { color: theme.textSecondary },
                  ]}
                >
                  Archived Accounts ({archivedAccounts.length})
                </Text>
                <ChevronDown
                  size={16}
                  color={theme.textSecondary}
                  style={
                    showArchived
                      ? { transform: [{ rotate: "180deg" }] }
                      : undefined
                  }
                />
              </Pressable>

              {showArchived && (
                <View style={styles.archivedList}>
                  {archivedAccounts.map((acc) => renderAccountCard(acc))}
                </View>
              )}
            </View>
          ) : undefined
        }
        renderItem={({ item }) => renderAccountCard(item)}
      />

      {/* Add / Edit Account Modal */}
      <Modal
        visible={accountModalOpen}
        transparent
        animationType="fade"
        onRequestClose={closeAccountModal}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={[
            styles.modalBackdrop,
            { backgroundColor: theme.modalBackdrop },
          ]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={closeAccountModal}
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
              contentContainerStyle={styles.modalInner}
            >
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                  {editingAccount ? "Edit Account" : "Add Account"}
                </Text>
                <Pressable onPress={closeAccountModal} hitSlop={8}>
                  <X size={18} color={theme.textPrimary} />
                </Pressable>
              </View>

              <View style={styles.fieldGroup}>
                <Text
                  style={[styles.fieldLabel, { color: theme.textSecondary }]}
                >
                  Account Name
                </Text>
                <TextInput
                  value={accountName}
                  onChangeText={(text) => {
                    setAccountName(text)
                    if (accountFormError) setAccountFormError(null)
                  }}
                  placeholder="e.g., HDFC Savings or ICICI Coral"
                  placeholderTextColor={theme.placeholder}
                  maxLength={36}
                  style={[
                    styles.input,
                    {
                      borderColor: theme.border,
                      backgroundColor: theme.surfaceSubtle,
                      color: theme.textPrimary,
                    },
                  ]}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text
                  style={[styles.fieldLabel, { color: theme.textSecondary }]}
                >
                  Account Type
                </Text>
                <View style={styles.chipRow}>
                  {AccountTypeValues.map((type) => {
                    const active = type === accountType
                    return (
                      <Pressable
                        key={type}
                        onPress={() => setAccountType(type)}
                        style={[
                          styles.typeChip,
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
                            styles.typeChipText,
                            {
                              color: active
                                ? theme.primaryText
                                : theme.textSecondary,
                            },
                          ]}
                        >
                          {ACCOUNT_TYPE_LABELS[type]}
                        </Text>
                      </Pressable>
                    )
                  })}
                </View>
              </View>

              {/* Initial Balance Input */}
              <View style={styles.fieldGroup}>
                <Text
                  style={[styles.fieldLabel, { color: theme.textSecondary }]}
                >
                  {accountType === AccountType.CREDIT_CARD
                    ? `Initial Balance (${currency}, negative = owed)`
                    : `Initial Balance (${currency})`}
                </Text>

                <View style={styles.amountInputRow}>
                  <View style={styles.amountBox}>
                    <Text
                      style={[
                        styles.currencyPrefix,
                        { color: theme.textMuted },
                      ]}
                    >
                      {symbol}
                    </Text>
                    <TextInput
                      value={initialBalanceText}
                      onChangeText={(text) => {
                        setInitialBalanceText(text)
                        if (accountFormError) setAccountFormError(null)
                      }}
                      placeholder="0.00"
                      placeholderTextColor={theme.placeholder}
                      keyboardType="numbers-and-punctuation"
                      style={[
                        styles.input,
                        styles.amountInput,
                        {
                          borderColor: theme.border,
                          backgroundColor: theme.surfaceSubtle,
                          color: theme.textPrimary,
                        },
                      ]}
                    />
                  </View>

                  <Pressable
                    onPress={() =>
                      setInitialBalanceText((prev) => toggleNumericSign(prev))
                    }
                    style={[
                      styles.signBtn,
                      {
                        borderColor: theme.border,
                        backgroundColor: theme.surfaceSubtle,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.signBtnText,
                        { color: theme.textSecondary },
                      ]}
                    >
                      +/-
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.chipRow}>
                  {QUICK_INITIAL_AMOUNTS.map((amt) => (
                    <Pressable
                      key={amt}
                      onPress={() => {
                        setInitialBalanceText(String(amt))
                        if (accountFormError) setAccountFormError(null)
                      }}
                      style={[
                        styles.quickChip,
                        {
                          backgroundColor: theme.surfaceSubtle,
                          borderColor: theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.quickChipText,
                          { color: theme.textSecondary },
                        ]}
                      >
                        {formatMoney(amt, currency, false)}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {accountType === AccountType.CREDIT_CARD && (
                <View
                  style={[
                    styles.creditBox,
                    {
                      backgroundColor: theme.surfaceSubtle,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <View style={styles.fieldGroup}>
                    <Text
                      style={[
                        styles.fieldLabel,
                        { color: theme.textSecondary },
                      ]}
                    >
                      Issuer / Card Note (optional)
                    </Text>
                    <TextInput
                      value={issuer}
                      onChangeText={setIssuer}
                      placeholder="e.g., HDFC •••• 9014"
                      placeholderTextColor={theme.placeholder}
                      style={[
                        styles.input,
                        {
                          borderColor: theme.border,
                          backgroundColor: theme.modalSurface,
                          color: theme.textPrimary,
                        },
                      ]}
                    />
                  </View>

                  <View style={styles.creditGrid}>
                    <View style={[styles.fieldGroup, styles.creditColWide]}>
                      <Text
                        style={[
                          styles.fieldLabel,
                          { color: theme.textSecondary },
                        ]}
                      >
                        Credit Limit ({symbol})
                      </Text>
                      <TextInput
                        value={creditLimitText}
                        onChangeText={setCreditLimitText}
                        placeholder="150000"
                        placeholderTextColor={theme.placeholder}
                        keyboardType="numeric"
                        style={[
                          styles.input,
                          {
                            borderColor: theme.border,
                            backgroundColor: theme.modalSurface,
                            color: theme.textPrimary,
                          },
                        ]}
                      />
                    </View>

                    <View style={[styles.fieldGroup, styles.creditColNarrow]}>
                      <Text
                        style={[
                          styles.fieldLabel,
                          { color: theme.textSecondary },
                        ]}
                      >
                        Cycle Day
                      </Text>
                      <TextInput
                        value={billingCycleDayText}
                        onChangeText={(t) =>
                          setBillingCycleDayText(t.replace(/[^0-9]/g, ""))
                        }
                        placeholder="15"
                        placeholderTextColor={theme.placeholder}
                        keyboardType="number-pad"
                        maxLength={2}
                        style={[
                          styles.input,
                          {
                            borderColor: theme.border,
                            backgroundColor: theme.modalSurface,
                            color: theme.textPrimary,
                          },
                        ]}
                      />
                    </View>

                    <View style={[styles.fieldGroup, styles.creditColNarrow]}>
                      <Text
                        style={[
                          styles.fieldLabel,
                          { color: theme.textSecondary },
                        ]}
                      >
                        Due Day
                      </Text>
                      <TextInput
                        value={dueDayText}
                        onChangeText={(t) =>
                          setDueDayText(t.replace(/[^0-9]/g, ""))
                        }
                        placeholder="5"
                        placeholderTextColor={theme.placeholder}
                        keyboardType="number-pad"
                        maxLength={2}
                        style={[
                          styles.input,
                          {
                            borderColor: theme.border,
                            backgroundColor: theme.modalSurface,
                            color: theme.textPrimary,
                          },
                        ]}
                      />
                    </View>
                  </View>
                </View>
              )}

              {editingPreview && (
                <View
                  style={[
                    styles.previewBox,
                    {
                      backgroundColor: theme.surfaceSubtle,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[styles.previewText, { color: theme.textSecondary }]}
                  >
                    Initial{" "}
                    <Text
                      style={[styles.previewBold, { color: theme.textPrimary }]}
                    >
                      {formatMoney(editingPreview.nextInitial, currency, true)}
                    </Text>{" "}
                    + Activity (
                    {editingPreview.activityFromBalance >= 0 ? "+" : "-"}
                    {formatMoney(
                      Math.abs(editingPreview.activityFromBalance),
                      currency,
                      false
                    )}
                    ) = Current{" "}
                    <Text
                      style={[styles.previewBold, { color: theme.textPrimary }]}
                    >
                      {formatMoney(editingPreview.nextCurrent, currency, true)}
                    </Text>
                  </Text>
                </View>
              )}

              {accountFormError && (
                <View
                  style={[
                    styles.errorBox,
                    {
                      backgroundColor: theme.negativeBg,
                      borderColor: theme.negativeBorder,
                    },
                  ]}
                >
                  <Text style={[styles.errorText, { color: theme.negative }]}>
                    {accountFormError}
                  </Text>
                </View>
              )}

              <View style={styles.modalActionRow}>
                {canArchiveEditing && editingAccount && (
                  <Pressable
                    onPress={() => void handleToggleArchive(editingAccount)}
                    disabled={isAccountBusy}
                    style={({ pressed }) => [
                      styles.secondaryBtn,
                      {
                        borderColor: theme.border,
                        backgroundColor: theme.surfaceSubtle,
                      },
                      pressed && { opacity: 0.75 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.secondaryBtnText,
                        { color: theme.textSecondary },
                      ]}
                    >
                      {editingAccount.isArchived ? "Restore" : "Archive"}
                    </Text>
                  </Pressable>
                )}

                <Pressable
                  onPress={() => void handleSaveAccount()}
                  disabled={isAccountBusy}
                  style={({ pressed }) => [
                    styles.saveBtn,
                    { backgroundColor: theme.primaryBg },
                    pressed && { transform: [{ scale: 0.98 }] },
                  ]}
                >
                  {isAccountBusy ? (
                    <ActivityIndicator color={theme.primaryText} />
                  ) : (
                    <Text
                      style={[styles.saveBtnText, { color: theme.primaryText }]}
                    >
                      {editingAccount ? "Save Account" : "Create Account"}
                    </Text>
                  )}
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Set Initial Balance Modal */}
      <Modal
        visible={initialModalAccount !== null}
        transparent
        animationType="fade"
        onRequestClose={closeInitialBalanceModal}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={[
            styles.modalBackdrop,
            { backgroundColor: theme.modalBackdrop },
          ]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={closeInitialBalanceModal}
          />
          {initialModalAccount && (
            <View
              style={[
                styles.modalCard,
                {
                  backgroundColor: theme.modalSurface,
                  borderColor: theme.borderStrong,
                },
              ]}
            >
              <View style={styles.modalInner}>
                <View style={styles.modalHeader}>
                  <View>
                    <Text
                      style={[styles.modalTitle, { color: theme.textPrimary }]}
                    >
                      Set Initial Balance
                    </Text>
                    <Text
                      style={[styles.modalSubtitle, { color: theme.textMuted }]}
                    >
                      {initialModalAccount.name} •{" "}
                      {ACCOUNT_TYPE_LABELS[initialModalAccount.type]}
                    </Text>
                  </View>
                  <Pressable onPress={closeInitialBalanceModal} hitSlop={8}>
                    <X size={18} color={theme.textPrimary} />
                  </Pressable>
                </View>

                <SegmentedControl<BalanceMode>
                  compact
                  equalWidth
                  value={balanceMode}
                  onChange={handleBalanceModeChange}
                  options={[
                    { value: "opening", label: "Opening Balance" },
                    { value: "reconcile", label: "Match Current" },
                  ]}
                />

                <View style={styles.fieldGroup}>
                  <Text
                    style={[styles.fieldLabel, { color: theme.textSecondary }]}
                  >
                    {balanceMode === "opening"
                      ? `Opening Balance (${initialModalAccount.currency})`
                      : `Actual Current Balance (${initialModalAccount.currency})`}
                  </Text>

                  <View style={styles.amountInputRow}>
                    <View style={styles.amountBox}>
                      <Text
                        style={[
                          styles.currencyPrefix,
                          { color: theme.textMuted },
                        ]}
                      >
                        {CurrencySymbols[initialModalAccount.currency] ?? "₹"}
                      </Text>
                      <TextInput
                        value={balanceInputText}
                        onChangeText={(text) => {
                          setBalanceInputText(text)
                          if (balanceFormError) setBalanceFormError(null)
                        }}
                        placeholder="0.00"
                        placeholderTextColor={theme.placeholder}
                        keyboardType="numbers-and-punctuation"
                        returnKeyType="done"
                        onSubmitEditing={() => void handleSaveInitialBalance()}
                        style={[
                          styles.input,
                          styles.amountInput,
                          {
                            borderColor: theme.border,
                            backgroundColor: theme.surfaceSubtle,
                            color: theme.textPrimary,
                          },
                        ]}
                      />
                    </View>

                    <Pressable
                      onPress={() =>
                        setBalanceInputText((prev) => toggleNumericSign(prev))
                      }
                      style={[
                        styles.signBtn,
                        {
                          borderColor: theme.border,
                          backgroundColor: theme.surfaceSubtle,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.signBtnText,
                          { color: theme.textSecondary },
                        ]}
                      >
                        +/-
                      </Text>
                    </Pressable>
                  </View>

                  {balanceMode === "opening" && (
                    <View style={styles.chipRow}>
                      {QUICK_INITIAL_AMOUNTS.map((amt) => (
                        <Pressable
                          key={amt}
                          onPress={() => {
                            setBalanceInputText(String(amt))
                            if (balanceFormError) setBalanceFormError(null)
                          }}
                          style={[
                            styles.quickChip,
                            {
                              backgroundColor: theme.surfaceSubtle,
                              borderColor: theme.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.quickChipText,
                              { color: theme.textSecondary },
                            ]}
                          >
                            {formatMoney(
                              amt,
                              initialModalAccount.currency,
                              false
                            )}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  )}
                </View>

                {initialModalPreview && (
                  <View
                    style={[
                      styles.previewBox,
                      {
                        backgroundColor: theme.surfaceSubtle,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.previewText,
                        { color: theme.textSecondary },
                      ]}
                    >
                      Opening balance:{" "}
                      <Text
                        style={[
                          styles.previewBold,
                          { color: theme.textPrimary },
                        ]}
                      >
                        {formatMoney(
                          initialModalPreview.nextInitial,
                          initialModalAccount.currency,
                          true
                        )}
                      </Text>
                    </Text>
                    <Text
                      style={[
                        styles.previewText,
                        { color: theme.textSecondary },
                      ]}
                    >
                      Linked activity ({initialModalPreview.txCount} txns):{" "}
                      <Text
                        style={[
                          styles.previewBold,
                          { color: theme.textPrimary },
                        ]}
                      >
                        {initialModalPreview.activityFromBalance >= 0
                          ? "+"
                          : "-"}
                        {formatMoney(
                          Math.abs(initialModalPreview.activityFromBalance),
                          initialModalAccount.currency,
                          true
                        )}
                      </Text>
                    </Text>
                    <Text
                      style={[
                        styles.previewText,
                        { color: theme.textSecondary },
                      ]}
                    >
                      Resulting current balance:{" "}
                      <Text
                        style={[
                          styles.previewBold,
                          { color: theme.textPrimary },
                        ]}
                      >
                        {formatMoney(
                          initialModalPreview.nextCurrent,
                          initialModalAccount.currency,
                          true
                        )}
                      </Text>
                    </Text>
                  </View>
                )}

                {balanceFormError && (
                  <View
                    style={[
                      styles.errorBox,
                      {
                        backgroundColor: theme.negativeBg,
                        borderColor: theme.negativeBorder,
                      },
                    ]}
                  >
                    <Text style={[styles.errorText, { color: theme.negative }]}>
                      {balanceFormError}
                    </Text>
                  </View>
                )}

                <Pressable
                  onPress={() => void handleSaveInitialBalance()}
                  disabled={updateAccount.isPending}
                  style={({ pressed }) => [
                    styles.saveBtnFull,
                    { backgroundColor: theme.primaryBg },
                    pressed && { transform: [{ scale: 0.98 }] },
                  ]}
                >
                  {updateAccount.isPending ? (
                    <ActivityIndicator color={theme.primaryText} />
                  ) : (
                    <Text
                      style={[styles.saveBtnText, { color: theme.primaryText }]}
                    >
                      Update Initial Balance
                    </Text>
                  )}
                </Pressable>
              </View>
            </View>
          )}
        </KeyboardAvoidingView>
      </Modal>

      {/* Account Transaction History Modal */}
      <Modal
        visible={historyAccount !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setHistoryAccount(null)}
      >
        <View
          style={[
            styles.historyOverlay,
            { backgroundColor: theme.modalBackdrop },
          ]}
        >
          <Pressable
            style={styles.historyDismissArea}
            onPress={() => setHistoryAccount(null)}
          />
          {historyAccount && (
            <View
              style={[
                styles.historySheet,
                {
                  backgroundColor: theme.modalSurface,
                  borderColor: theme.borderStrong,
                  paddingBottom: Math.max(insets.bottom + 14, 24),
                },
              ]}
            >
              <View
                style={[
                  styles.historyHandle,
                  { backgroundColor: theme.border },
                ]}
              />

              <View style={styles.historyHeader}>
                <View style={styles.historyTitleCol}>
                  <Text
                    numberOfLines={1}
                    style={[styles.modalTitle, { color: theme.textPrimary }]}
                  >
                    {historyAccount.name}
                  </Text>
                  <Text style={[styles.historySub, { color: theme.textMuted }]}>
                    {ACCOUNT_TYPE_LABELS[historyAccount.type]} • Balance{" "}
                    {isMasked
                      ? `${symbol} •••••`
                      : formatMoney(
                          historyAccount.balance,
                          historyAccount.currency,
                          true
                        )}
                  </Text>
                </View>

                <Pressable
                  onPress={() => setHistoryAccount(null)}
                  hitSlop={8}
                  style={[
                    styles.historyCloseBtn,
                    {
                      backgroundColor: theme.surfaceSubtle,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <X size={18} color={theme.textPrimary} />
                </Pressable>
              </View>

              <SegmentedControl<HistoryFilter>
                compact
                equalWidth
                value={historyFilter}
                onChange={(val) => {
                  triggerHaptic("selection")
                  setHistoryFilter(val)
                }}
                options={[
                  { value: "all", label: "All" },
                  { value: "debit", label: "Debit" },
                  { value: "credit", label: "Credit" },
                  { value: "transfer", label: "Transfer" },
                ]}
                style={styles.historyFilterBar}
              />

              <FlatList
                data={historyTransactions}
                keyExtractor={(item) => item._id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.historyListContent}
                ItemSeparatorComponent={() => (
                  <View style={styles.historyListSep} />
                )}
                ListEmptyComponent={
                  <GlassCard borderRadius={16} contentStyle={styles.emptyCard}>
                    <Text
                      style={[styles.emptyText, { color: theme.textMuted }]}
                    >
                      No matching transactions for {historyAccount.name}.
                    </Text>
                  </GlassCard>
                }
                renderItem={({ item }) => {
                  const cat = categoryMap.get(item.category)
                  const fromAcc = accountMap.get(item.account)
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
                      accountName={fromAcc?.name ?? "Account"}
                      toAccountName={toAcc?.name}
                      currency={historyAccount.currency}
                      isMasked={isMasked}
                      onPress={() => {
                        setHistoryAccount(null)
                        onEditTransaction?.(item)
                      }}
                    />
                  )
                }}
              />
            </View>
          )}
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 13.5,
    fontWeight: "500",
  },
  title: {
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  eyeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  addBtnContent: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    gap: 5,
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  listHeaderWrap: {
    gap: 12,
    marginBottom: 4,
  },
  summaryCard: {
    marginBottom: 0,
  },
  summaryContent: {
    padding: 18,
    gap: 12,
  },
  summaryTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  mutedCaption: {
    fontSize: 12,
  },
  countPillContent: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  countPillText: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  netWorthText: {
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.8,
    fontVariant: ["tabular-nums"],
  },
  metricsRow: {
    flexDirection: "row",
    gap: 8,
  },
  metricBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1,
  },
  metricDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  metricLabel: {
    fontSize: 11.5,
    fontWeight: "500",
  },
  metricValue: {
    marginLeft: "auto",
    fontSize: 12.5,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  allocationWrap: {
    gap: 8,
    marginTop: 2,
  },
  allocationTrack: {
    flexDirection: "row",
    gap: 3,
    height: 7,
    borderRadius: 9999,
    overflow: "hidden",
  },
  allocationSeg: {
    height: "100%",
    borderRadius: 9999,
  },
  allocationLegend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  legendText: {
    fontSize: 11.5,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  archivedCard: {
    opacity: 0.72,
  },
  accountCardContent: {
    padding: 14,
    gap: 11,
  },
  accountTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  accountBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  accountInfo: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  accountTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  accountName: {
    fontSize: 14.5,
    fontWeight: "700",
    flexShrink: 1,
  },
  typePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
    borderWidth: 1,
  },
  typePillText: {
    fontSize: 10.5,
    fontWeight: "700",
  },
  issuerText: {
    fontSize: 11.5,
  },
  submetaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 2,
  },
  initialText: {
    fontSize: 11.5,
    fontVariant: ["tabular-nums"],
  },
  deltaPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 9999,
  },
  deltaText: {
    fontSize: 10.5,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  balanceCol: {
    alignItems: "flex-end",
  },
  accountBalance: {
    fontSize: 15,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  txCountText: {
    marginTop: 2,
    fontSize: 11,
    fontVariant: ["tabular-nums"],
  },
  utilizationBox: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  utilizationMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  utilizationText: {
    fontSize: 11,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  utilizationTrack: {
    height: 5,
    borderRadius: 9999,
    overflow: "hidden",
  },
  utilizationFill: {
    height: "100%",
    borderRadius: 9999,
  },
  actionsStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: 1,
  },
  actionBtnGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  actionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9999,
    borderWidth: 1,
  },
  actionChipText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  loadingWrap: {
    paddingVertical: 40,
    alignItems: "center",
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
  archivedSection: {
    marginTop: 6,
    gap: 10,
  },
  archivedToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  archivedToggleText: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  archivedList: {
    gap: 11,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  modalCard: {
    width: "100%",
    maxHeight: "86%",
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
  },
  modalInner: {
    padding: 18,
    gap: 12,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  modalSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  input: {
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    fontSize: 14.5,
  },
  amountInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  amountBox: {
    flex: 1,
    position: "relative",
    justifyContent: "center",
  },
  currencyPrefix: {
    position: "absolute",
    left: 13,
    zIndex: 1,
    fontSize: 15.5,
    fontWeight: "700",
  },
  amountInput: {
    paddingLeft: 30,
    fontSize: 16,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  signBtn: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  signBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  typeChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9999,
    borderWidth: 1,
  },
  typeChipText: {
    fontSize: 12,
    fontWeight: "700",
  },
  quickChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9999,
    borderWidth: 1,
  },
  quickChipText: {
    fontSize: 11.5,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  creditBox: {
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
  },
  creditGrid: {
    flexDirection: "row",
    gap: 10,
  },
  creditColWide: {
    flex: 1.5,
  },
  creditColNarrow: {
    flex: 1,
  },
  previewBox: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    gap: 3,
  },
  previewText: {
    fontSize: 12,
    lineHeight: 17,
  },
  previewBold: {
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  errorBox: {
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 12,
    fontWeight: "600",
  },
  modalActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 4,
  },
  secondaryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: "600",
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnFull: {
    marginTop: 4,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnText: {
    fontSize: 14.5,
    fontWeight: "700",
  },
  cycleInsightsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 4,
  },
  dueBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
    borderWidth: 1,
  },
  dueBadgeText: {
    fontSize: 10.5,
    fontWeight: "700",
  },
  historyOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  historyDismissArea: {
    flex: 1,
  },
  historySheet: {
    height: "78%",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingTop: 12,
    paddingHorizontal: 18,
  },
  historyHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 12,
  },
  historyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 12,
  },
  historyTitleCol: {
    flex: 1,
    minWidth: 0,
  },
  historySub: {
    fontSize: 12.5,
    fontWeight: "600",
    marginTop: 2,
    fontVariant: ["tabular-nums"],
  },
  historyCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  historyFilterBar: {
    marginBottom: 12,
  },
  historyListContent: {
    paddingBottom: 16,
  },
  historyListSep: {
    height: 10,
  },
})
