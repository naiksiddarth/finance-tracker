import React, { useMemo, useState } from "react"
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native"
import { Calendar, Copy, Plus, Trash2, X } from "lucide-react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { AccountType } from "@finance-tracker/shared/constants/account"
import {
  CategoryType,
  DefaultTransferCategoryNames,
} from "@finance-tracker/shared/constants/category"
import { CurrencySymbols } from "@finance-tracker/shared/constants/transactions"
import { ApiError } from "@/api/api-error"
import { SegmentedControl } from "@/components/ui/SegmentedControl"
import { useAuth } from "@/context/AuthContext"
import { useLiquidTheme } from "@/context/ThemeContext"
import { useAccounts } from "@/hooks/useAccounts"
import { useCategories, useCreateCategory } from "@/hooks/useCategories"
import {
  useCreateTransaction,
  useDeleteTransaction,
  useUpdateTransaction,
} from "@/hooks/useTransactions"
import type { ApiTransaction } from "@/types/api"
import { formatMoney } from "@/utils/format"
import { triggerHaptic } from "@/utils/haptics"

export interface TransactionPreset {
  type?: FormTxType
  accountId?: string
  toAccountId?: string
  amount?: string
  categoryId?: string
  description?: string
  date?: Date
}

interface TransactionSheetProps {
  visible: boolean
  editingTransaction: ApiTransaction | null
  initialPreset?: TransactionPreset | null
  onDuplicate?: (preset: TransactionPreset) => void
  onClose: () => void
}

type FormTxType = "expense" | "income" | "transfer"

function TransactionSheetBody({
  editingTransaction,
  initialPreset,
  onDuplicate,
  onClose,
}: {
  editingTransaction: ApiTransaction | null
  initialPreset?: TransactionPreset | null
  onDuplicate?: (preset: TransactionPreset) => void
  onClose: () => void
}) {
  const insets = useSafeAreaInsets()
  const { currency } = useAuth()
  const { theme, showToast } = useLiquidTheme()
  const symbol = CurrencySymbols[currency] ?? "₹"

  const { data: categories = [] } = useCategories()
  const { data: accounts = [] } = useAccounts()
  const createTx = useCreateTransaction()
  const updateTx = useUpdateTransaction()
  const deleteTx = useDeleteTransaction()
  const createCat = useCreateCategory()

  const isEditing = editingTransaction !== null

  const [txType, setTxType] = useState<FormTxType>(
    editingTransaction?.type === "credit"
      ? "income"
      : editingTransaction?.type === "transfer"
        ? "transfer"
        : (initialPreset?.type ?? "expense")
  )
  const [amountText, setAmountText] = useState(
    editingTransaction
      ? String(editingTransaction.amount)
      : (initialPreset?.amount ?? "")
  )
  const [description, setDescription] = useState(
    editingTransaction?.description ?? initialPreset?.description ?? ""
  )
  const [selectedAccountId, setSelectedAccountId] = useState(
    editingTransaction?.account ?? initialPreset?.accountId ?? ""
  )
  const [selectedToAccountId, setSelectedToAccountId] = useState(
    editingTransaction?.toAccount ?? initialPreset?.toAccountId ?? ""
  )
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    editingTransaction?.category ?? initialPreset?.categoryId ?? ""
  )
  const [txDate, setTxDate] = useState<Date>(
    editingTransaction
      ? new Date(editingTransaction.date)
      : (initialPreset?.date ?? new Date())
  )
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const [addingCat, setAddingCat] = useState(false)
  const [newCatName, setNewCatName] = useState("")

  const filteredCategories = useMemo(
    () =>
      categories.filter((c) => {
        if (txType === "income") return c.type === CategoryType.INCOME
        if (txType === "transfer") return c.type === CategoryType.TRANSFER
        return c.type === CategoryType.EXPENSE
      }),
    [categories, txType]
  )

  const visibleAccounts = useMemo(
    () =>
      accounts.filter(
        (a) =>
          !a.isArchived ||
          a._id === editingTransaction?.account ||
          a._id === editingTransaction?.toAccount
      ),
    [accounts, editingTransaction?.account, editingTransaction?.toAccount]
  )

  const accountId = visibleAccounts.some((a) => a._id === selectedAccountId)
    ? selectedAccountId
    : (visibleAccounts[0]?._id ?? "")

  const fromAccount = useMemo(
    () => visibleAccounts.find((a) => a._id === accountId),
    [visibleAccounts, accountId]
  )

  const toAccountCandidates = useMemo(
    () => visibleAccounts.filter((a) => a._id !== accountId),
    [visibleAccounts, accountId]
  )

  const toAccountId =
    txType === "transfer"
      ? toAccountCandidates.some((a) => a._id === selectedToAccountId)
        ? selectedToAccountId
        : (toAccountCandidates[0]?._id ?? "")
      : ""

  const toAccount = useMemo(
    () => toAccountCandidates.find((a) => a._id === toAccountId),
    [toAccountCandidates, toAccountId]
  )

  const isCardRepayment =
    txType === "transfer" &&
    fromAccount !== undefined &&
    toAccount !== undefined &&
    fromAccount.type !== AccountType.CREDIT_CARD &&
    toAccount.type === AccountType.CREDIT_CARD

  const preferredTransferCategoryId = useMemo(() => {
    if (txType !== "transfer") return ""
    const targetName = isCardRepayment
      ? DefaultTransferCategoryNames.REPAYMENT
      : DefaultTransferCategoryNames.TRANSFER
    const match =
      filteredCategories.find(
        (c) => c.name.toLowerCase() === targetName.toLowerCase()
      ) ??
      (isCardRepayment
        ? filteredCategories.find((c) => c.name.toLowerCase().includes("repay"))
        : undefined)
    return match?._id ?? filteredCategories[0]?._id ?? ""
  }, [filteredCategories, isCardRepayment, txType])

  const categoryId =
    selectedCategoryId &&
    filteredCategories.some((c) => c._id === selectedCategoryId)
      ? selectedCategoryId
      : txType === "transfer"
        ? preferredTransferCategoryId
        : (filteredCategories[0]?._id ?? "")

  const shiftDateDays = (delta: number) => {
    setTxDate((prev) => {
      const next = new Date(prev)
      next.setDate(next.getDate() + delta)
      return next
    })
  }

  const handleCreateQuickCategory = async () => {
    const trimmed = newCatName.trim()
    if (trimmed.length < 3) {
      triggerHaptic("error")
      setErrorMsg("Category name must be at least 3 characters.")
      return
    }
    setErrorMsg(null)
    try {
      const created = await createCat.mutateAsync({
        name: trimmed,
        type:
          txType === "income"
            ? CategoryType.INCOME
            : txType === "transfer"
              ? CategoryType.TRANSFER
              : CategoryType.EXPENSE,
      })
      setSelectedCategoryId(created._id)
      setAddingCat(false)
      setNewCatName("")
      triggerHaptic("success")
      showToast(`Category "${created.name}" added`)
    } catch (err) {
      triggerHaptic("error")
      setErrorMsg(
        err instanceof ApiError
          ? err.getFriendlyMessage()
          : "Could not create category"
      )
    }
  }

  const handleSave = async () => {
    setErrorMsg(null)
    const numericAmount = Number(amountText)
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      triggerHaptic("error")
      setErrorMsg("Enter a valid amount greater than 0.")
      return
    }
    if (!accountId) {
      triggerHaptic("error")
      setErrorMsg("Please select an account.")
      return
    }
    if (txType === "transfer") {
      if (!toAccountId) {
        triggerHaptic("error")
        setErrorMsg("Please add and select a destination account.")
        return
      }
      if (toAccountId === accountId) {
        triggerHaptic("error")
        setErrorMsg("Source and destination accounts must be different.")
        return
      }
      if (
        fromAccount &&
        toAccount &&
        fromAccount.currency !== toAccount.currency
      ) {
        triggerHaptic("error")
        setErrorMsg("Source and destination accounts must share a currency.")
        return
      }
    }
    if (!categoryId) {
      triggerHaptic("error")
      setErrorMsg("Please select a category.")
      return
    }

    try {
      if (editingTransaction) {
        await updateTx.mutateAsync({
          _id: editingTransaction._id,
          amount: numericAmount,
          account: accountId,
          ...(txType === "transfer" ? { toAccount: toAccountId } : {}),
          category: categoryId,
          date: txDate.toISOString(),
          description: description.trim(),
        })
        triggerHaptic("success")
        showToast("Transaction updated")
      } else {
        await createTx.mutateAsync({
          amount: numericAmount,
          account: accountId,
          ...(txType === "transfer" ? { toAccount: toAccountId } : {}),
          type:
            txType === "income"
              ? "credit"
              : txType === "transfer"
                ? "transfer"
                : "debit",
          date: txDate.toISOString(),
          category: categoryId,
          description: description.trim() || undefined,
        })
        triggerHaptic("success")
        showToast(
          txType === "transfer"
            ? `Transferred ${formatMoney(numericAmount, fromAccount?.currency ?? currency, false)}`
            : `Saved ${formatMoney(numericAmount, currency, false)}`
        )
      }
      onClose()
    } catch (err) {
      triggerHaptic("error")
      setErrorMsg(
        err instanceof ApiError
          ? err.getFriendlyMessage()
          : "Failed to save transaction"
      )
    }
  }

  const handleDelete = () => {
    if (!editingTransaction) return
    Alert.alert(
      "Delete transaction?",
      "This will remove the transaction and update your balance.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            void deleteTx
              .mutateAsync(editingTransaction._id)
              .then(() => {
                triggerHaptic("success")
                showToast("Transaction deleted")
                onClose()
              })
              .catch((err) => {
                triggerHaptic("error")
                setErrorMsg(
                  err instanceof ApiError
                    ? err.getFriendlyMessage()
                    : "Could not delete transaction"
                )
              })
          },
        },
      ]
    )
  }

  const isBusy =
    createTx.isPending ||
    updateTx.isPending ||
    deleteTx.isPending ||
    createCat.isPending

  const inputStyle = [
    styles.input,
    {
      borderColor: theme.border,
      backgroundColor: theme.surfaceSubtle,
      color: theme.textPrimary,
    },
  ]

  return (
    <View
      style={[
        styles.drawer,
        {
          paddingBottom: Math.max(insets.bottom + 14, 24),
          backgroundColor: theme.modalSurface,
          borderColor: theme.borderStrong,
        },
      ]}
    >
      <View style={[styles.handle, { backgroundColor: theme.border }]} />

      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          {isEditing ? "Edit Transaction" : "Add Transaction"}
        </Text>

        <View style={styles.headerActions}>
          {isEditing && onDuplicate && (
            <Pressable
              onPress={() => {
                triggerHaptic("impact")
                onDuplicate({
                  type: txType,
                  accountId,
                  toAccountId: txType === "transfer" ? toAccountId : undefined,
                  amount: amountText,
                  categoryId,
                  description: description.trim(),
                  date: new Date(),
                })
                showToast("Cloned with today's date")
              }}
              disabled={isBusy}
              accessibilityLabel="Duplicate transaction"
              style={[
                styles.iconBtn,
                {
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: theme.border,
                },
              ]}
            >
              <Copy size={16} color={theme.textPrimary} />
            </Pressable>
          )}
          {isEditing && (
            <Pressable
              onPress={handleDelete}
              disabled={isBusy}
              accessibilityLabel="Delete transaction"
              style={[
                styles.iconBtn,
                {
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: theme.border,
                },
              ]}
            >
              <Trash2 size={17} color={theme.negative} />
            </Pressable>
          )}
          <Pressable
            onPress={onClose}
            style={[
              styles.iconBtn,
              {
                backgroundColor: theme.surfaceSubtle,
                borderColor: theme.border,
              },
            ]}
          >
            <X size={18} color={theme.textPrimary} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.form}
      >
        {!isEditing && (
          <SegmentedControl
            equalWidth
            value={txType}
            onChange={(nextType) => {
              setTxType(nextType)
              setSelectedCategoryId("")
              setErrorMsg(null)
            }}
            options={[
              { value: "expense", label: "Expense" },
              { value: "income", label: "Income" },
              { value: "transfer", label: "Transfer" },
            ]}
            style={styles.typeSwitch}
          />
        )}

        <View style={styles.fieldGroup}>
          <View style={styles.catLabelRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
              Amount ({fromAccount?.currency ?? currency})
            </Text>
            {isCardRepayment && toAccount && toAccount.balance < 0 && (
              <Pressable
                onPress={() => {
                  triggerHaptic("selection")
                  setAmountText(String(Math.abs(toAccount.balance)))
                }}
                style={[
                  styles.addCatToggle,
                  { backgroundColor: theme.positiveBg },
                ]}
              >
                <Text style={[styles.addCatText, { color: theme.positive }]}>
                  Pay due (
                  {formatMoney(
                    Math.abs(toAccount.balance),
                    toAccount.currency,
                    false
                  )}
                  )
                </Text>
              </Pressable>
            )}
          </View>
          <View style={styles.amountBox}>
            <Text style={[styles.currencyPrefix, { color: theme.textMuted }]}>
              {CurrencySymbols[fromAccount?.currency ?? currency] ?? symbol}
            </Text>
            <TextInput
              value={amountText}
              onChangeText={setAmountText}
              placeholder="0.00"
              placeholderTextColor={theme.placeholder}
              keyboardType="decimal-pad"
              style={[...inputStyle, styles.amountInput]}
            />
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
            {txType === "transfer"
              ? "Note (optional)"
              : "Description / Merchant"}
          </Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder={
              txType === "transfer"
                ? isCardRepayment
                  ? "e.g., Credit card bill settlement"
                  : "e.g., Savings to checking transfer"
                : "e.g., Blue Tokai Coffee • UPI"
            }
            placeholderTextColor={theme.placeholder}
            maxLength={80}
            style={inputStyle}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
            {txType === "transfer" ? "From Account" : "Account"}
          </Text>
          <View style={styles.chipGrid}>
            {visibleAccounts.map((acc) => {
              const active = acc._id === accountId
              return (
                <Pressable
                  key={acc._id}
                  onPress={() => {
                    setSelectedAccountId(acc._id)
                    if (txType === "transfer") {
                      setSelectedCategoryId("")
                    }
                  }}
                  style={[
                    styles.chip,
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
                      styles.chipText,
                      {
                        color: active ? theme.primaryText : theme.textSecondary,
                      },
                    ]}
                  >
                    {acc.name}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </View>

        {txType === "transfer" && (
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
              To Account
            </Text>
            {toAccountCandidates.length === 0 ? (
              <Text style={[styles.errorText, { color: theme.textMuted }]}>
                Add another account to transfer funds.
              </Text>
            ) : (
              <View style={styles.chipGrid}>
                {toAccountCandidates.map((acc) => {
                  const active = acc._id === toAccountId
                  return (
                    <Pressable
                      key={acc._id}
                      onPress={() => {
                        setSelectedToAccountId(acc._id)
                        setSelectedCategoryId("")
                      }}
                      style={[
                        styles.chip,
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
                          styles.chipText,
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
            )}
          </View>
        )}

        <View style={styles.fieldGroup}>
          <View style={styles.catLabelRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
              Category
            </Text>
            <Pressable
              onPress={() => setAddingCat((prev) => !prev)}
              style={[
                styles.addCatToggle,
                { backgroundColor: theme.primaryBg },
              ]}
            >
              <Plus size={13} color={theme.primaryText} />
              <Text style={[styles.addCatText, { color: theme.primaryText }]}>
                New
              </Text>
            </Pressable>
          </View>

          {addingCat && (
            <View style={styles.newCatRow}>
              <TextInput
                value={newCatName}
                onChangeText={setNewCatName}
                placeholder="Category name..."
                placeholderTextColor={theme.placeholder}
                style={[...inputStyle, styles.newCatInput]}
              />
              <Pressable
                onPress={() => void handleCreateQuickCategory()}
                style={[styles.newCatBtn, { backgroundColor: theme.primaryBg }]}
              >
                <Text
                  style={[styles.newCatBtnText, { color: theme.primaryText }]}
                >
                  Add
                </Text>
              </Pressable>
            </View>
          )}

          <View style={styles.chipGrid}>
            {filteredCategories.map((cat) => {
              const active = cat._id === categoryId
              return (
                <Pressable
                  key={cat._id}
                  onPress={() => setSelectedCategoryId(cat._id)}
                  style={[
                    styles.chip,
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
                      styles.chipText,
                      {
                        color: active ? theme.primaryText : theme.textSecondary,
                      },
                    ]}
                  >
                    {cat.name}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
            Date
          </Text>
          <View style={styles.dateRow}>
            <View
              style={[
                styles.dateBadge,
                {
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: theme.border,
                },
              ]}
            >
              <Calendar size={14} color={theme.textSecondary} />
              <Text style={[styles.dateText, { color: theme.textPrimary }]}>
                {txDate.toLocaleDateString("en-US", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </Text>
            </View>

            <View style={styles.dateStepGroup}>
              <Pressable
                onPress={() => shiftDateDays(-1)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: theme.surfaceSubtle,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: theme.textSecondary }]}>
                  -1d
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setTxDate(new Date())}
                style={[
                  styles.chip,
                  {
                    backgroundColor: theme.surfaceSubtle,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: theme.textSecondary }]}>
                  Today
                </Text>
              </Pressable>
              <Pressable
                onPress={() => shiftDateDays(1)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: theme.surfaceSubtle,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: theme.textSecondary }]}>
                  +1d
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        {errorMsg && (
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
              {errorMsg}
            </Text>
          </View>
        )}

        <Pressable
          onPress={() => void handleSave()}
          disabled={isBusy}
          style={({ pressed }) => [
            styles.submitBtn,
            { backgroundColor: theme.primaryBg },
            pressed && { transform: [{ scale: 0.98 }] },
          ]}
        >
          {isBusy ? (
            <ActivityIndicator color={theme.primaryText} />
          ) : (
            <Text style={[styles.submitText, { color: theme.primaryText }]}>
              {isEditing ? "Update Transaction" : "Save Transaction"}
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </View>
  )
}

export function TransactionSheet({
  visible,
  editingTransaction,
  initialPreset,
  onDuplicate,
  onClose,
}: TransactionSheetProps) {
  const { theme } = useLiquidTheme()

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={[styles.backdrop, { backgroundColor: theme.modalBackdrop }]}
      >
        <Pressable style={styles.dismissArea} onPress={onClose} />
        {visible && (
          <TransactionSheetBody
            key={`${editingTransaction?._id ?? "new"}-${initialPreset?.type ?? "default"}-${initialPreset?.toAccountId ?? ""}-${initialPreset?.date?.getTime() ?? ""}`}
            editingTransaction={editingTransaction}
            initialPreset={initialPreset}
            onDuplicate={onDuplicate}
            onClose={onClose}
          />
        )}
      </KeyboardAvoidingView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  dismissArea: {
    flex: 1,
  },
  drawer: {
    maxHeight: "86%",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: "hidden",
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingTop: 12,
    paddingHorizontal: 18,
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  form: {
    gap: 13,
    paddingBottom: 10,
  },
  typeSwitch: {
    alignSelf: "flex-start",
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  amountBox: {
    position: "relative",
    justifyContent: "center",
  },
  currencyPrefix: {
    position: "absolute",
    left: 14,
    zIndex: 1,
    fontSize: 17,
    fontWeight: "700",
  },
  input: {
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    fontSize: 14.5,
  },
  amountInput: {
    paddingLeft: 32,
    fontSize: 18,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "700",
  },
  catLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  addCatToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  addCatText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  newCatRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  newCatInput: {
    flex: 1,
    paddingVertical: 8,
  },
  newCatBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
  },
  newCatBtnText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  dateBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  dateText: {
    fontSize: 12.5,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  dateStepGroup: {
    flexDirection: "row",
    gap: 6,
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
  submitBtn: {
    marginTop: 4,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  submitText: {
    fontSize: 15,
    fontWeight: "700",
  },
})
