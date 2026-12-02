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
import { LinearGradient } from "expo-linear-gradient"
import { Calendar, Plus, Trash2, X } from "lucide-react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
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
import { GLASS_TOKENS } from "@/theme/themes"
import type { ApiTransaction } from "@/types/api"
import { formatMoney } from "@/utils/format"

interface TransactionSheetProps {
  visible: boolean
  editingTransaction: ApiTransaction | null
  onClose: () => void
}

type FormTxType = "expense" | "income"

function TransactionSheetBody({
  editingTransaction,
  onClose,
}: {
  editingTransaction: ApiTransaction | null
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
    editingTransaction?.type === "credit" ? "income" : "expense"
  )
  const [amountText, setAmountText] = useState(
    editingTransaction ? String(editingTransaction.amount) : ""
  )
  const [description, setDescription] = useState(
    editingTransaction?.description ?? ""
  )
  const [selectedAccountId, setSelectedAccountId] = useState(
    editingTransaction?.account ?? ""
  )
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    editingTransaction?.category ?? ""
  )
  const [txDate, setTxDate] = useState<Date>(
    editingTransaction ? new Date(editingTransaction.date) : new Date()
  )
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const [addingCat, setAddingCat] = useState(false)
  const [newCatName, setNewCatName] = useState("")

  const filteredCategories = useMemo(
    () =>
      categories.filter((c) =>
        txType === "income" ? c.type === "income" : c.type === "expense"
      ),
    [categories, txType]
  )

  const accountId = accounts.some((a) => a._id === selectedAccountId)
    ? selectedAccountId
    : (accounts[0]?._id ?? "")

  const categoryId = filteredCategories.some(
    (c) => c._id === selectedCategoryId
  )
    ? selectedCategoryId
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
      setErrorMsg("Category name must be at least 3 characters.")
      return
    }
    setErrorMsg(null)
    try {
      const created = await createCat.mutateAsync({
        name: trimmed,
        type: txType === "income" ? "income" : "expense",
      })
      setSelectedCategoryId(created._id)
      setAddingCat(false)
      setNewCatName("")
      showToast(`Category "${created.name}" added`)
    } catch (err) {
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
      setErrorMsg("Enter a valid amount greater than 0.")
      return
    }
    if (!accountId) {
      setErrorMsg("Please select an account.")
      return
    }
    if (!categoryId) {
      setErrorMsg("Please select a category.")
      return
    }

    try {
      if (editingTransaction) {
        await updateTx.mutateAsync({
          _id: editingTransaction._id,
          amount: numericAmount,
          account: accountId,
          category: categoryId,
          date: txDate.toISOString(),
          description: description.trim(),
        })
        showToast("Transaction updated")
      } else {
        await createTx.mutateAsync({
          amount: numericAmount,
          account: accountId,
          type: txType === "income" ? "credit" : "debit",
          date: txDate.toISOString(),
          category: categoryId,
          description: description.trim() || undefined,
        })
        showToast(`Saved ${formatMoney(numericAmount, currency, false)}`)
      }
      onClose()
    } catch (err) {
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
                showToast("Transaction deleted")
                onClose()
              })
              .catch((err) => {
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

  return (
    <View
      style={[
        styles.drawer,
        { paddingBottom: Math.max(insets.bottom + 14, 24) },
      ]}
    >
      <LinearGradient
        colors={GLASS_TOKENS.drawerGradient}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.handle} />

      <View style={styles.header}>
        <Text style={styles.title}>
          {isEditing ? "Edit Transaction" : "Add Transaction"}
        </Text>

        <View style={styles.headerActions}>
          {isEditing && (
            <Pressable
              onPress={handleDelete}
              disabled={isBusy}
              style={styles.iconBtn}
            >
              <Trash2 size={17} color={GLASS_TOKENS.coral} />
            </Pressable>
          )}
          <Pressable onPress={onClose} style={styles.iconBtn}>
            <X size={18} color={GLASS_TOKENS.textPrimary} />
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
            value={txType}
            onChange={setTxType}
            options={[
              { value: "expense", label: "Expense" },
              { value: "income", label: "Income" },
            ]}
            style={styles.typeSwitch}
          />
        )}

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Amount ({currency})</Text>
          <View style={styles.amountBox}>
            <Text style={styles.currencyPrefix}>{symbol}</Text>
            <TextInput
              value={amountText}
              onChangeText={setAmountText}
              placeholder="0.00"
              placeholderTextColor="rgba(226, 232, 240, 0.42)"
              keyboardType="decimal-pad"
              style={[styles.input, styles.amountInput]}
            />
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Description / Merchant</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="e.g., Blue Tokai Coffee • UPI"
            placeholderTextColor="rgba(226, 232, 240, 0.42)"
            maxLength={80}
            style={styles.input}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Account</Text>
          <View style={styles.chipGrid}>
            {accounts.map((acc) => {
              const active = acc._id === accountId
              return (
                <Pressable
                  key={acc._id}
                  onPress={() => setSelectedAccountId(acc._id)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {acc.name}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <View style={styles.catLabelRow}>
            <Text style={styles.fieldLabel}>Category</Text>
            <Pressable
              onPress={() => setAddingCat((prev) => !prev)}
              style={styles.addCatToggle}
            >
              <Plus size={13} color="#2dd4bf" />
              <Text style={styles.addCatText}>New</Text>
            </Pressable>
          </View>

          {addingCat && (
            <View style={styles.newCatRow}>
              <TextInput
                value={newCatName}
                onChangeText={setNewCatName}
                placeholder="Category name..."
                placeholderTextColor="rgba(226, 232, 240, 0.42)"
                style={[styles.input, styles.newCatInput]}
              />
              <Pressable
                onPress={() => void handleCreateQuickCategory()}
                style={styles.newCatBtn}
              >
                <Text style={styles.newCatBtnText}>Add</Text>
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
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {cat.name}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Date</Text>
          <View style={styles.dateRow}>
            <View style={styles.dateBadge}>
              <Calendar size={14} color={GLASS_TOKENS.textSecondary} />
              <Text style={styles.dateText}>
                {txDate.toLocaleDateString("en-US", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </Text>
            </View>

            <View style={styles.dateStepGroup}>
              <Pressable onPress={() => shiftDateDays(-1)} style={styles.chip}>
                <Text style={styles.chipText}>-1d</Text>
              </Pressable>
              <Pressable
                onPress={() => setTxDate(new Date())}
                style={styles.chip}
              >
                <Text style={styles.chipText}>Today</Text>
              </Pressable>
              <Pressable onPress={() => shiftDateDays(1)} style={styles.chip}>
                <Text style={styles.chipText}>+1d</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {errorMsg && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        )}

        <Pressable
          onPress={() => void handleSave()}
          disabled={isBusy}
          style={({ pressed }) => [
            styles.submitWrap,
            pressed && { transform: [{ scale: 0.98 }] },
          ]}
        >
          <LinearGradient
            colors={theme.accentGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.submitBtn}
          >
            {isBusy ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.submitText}>
                {isEditing ? "Update Transaction" : "Save Transaction"}
              </Text>
            )}
          </LinearGradient>
        </Pressable>
      </ScrollView>
    </View>
  )
}

export function TransactionSheet({
  visible,
  editingTransaction,
  onClose,
}: TransactionSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.backdrop}
      >
        <Pressable style={styles.dismissArea} onPress={onClose} />
        {visible && (
          <TransactionSheetBody
            key={editingTransaction?._id ?? "new"}
            editingTransaction={editingTransaction}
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
    backgroundColor: "rgba(3, 8, 18, 0.58)",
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
    borderColor: "rgba(255, 255, 255, 0.22)",
    paddingTop: 12,
    paddingHorizontal: 18,
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255, 255, 255, 0.28)",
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
    color: GLASS_TOKENS.textPrimary,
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
    backgroundColor: "rgba(255, 255, 255, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.20)",
  },
  form: {
    gap: 13,
    paddingBottom: 10,
  },
  typeSwitch: {
    width: 190,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: GLASS_TOKENS.textSecondary,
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
    color: GLASS_TOKENS.textSecondary,
  },
  input: {
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.18)",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    color: "#ffffff",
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
    borderColor: "rgba(255, 255, 255, 0.16)",
    backgroundColor: "rgba(255, 255, 255, 0.07)",
  },
  chipActive: {
    backgroundColor: "rgba(255, 255, 255, 0.20)",
    borderColor: "rgba(255, 255, 255, 0.42)",
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600",
    color: GLASS_TOKENS.textSecondary,
  },
  chipTextActive: {
    color: "#ffffff",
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
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999,
    backgroundColor: "rgba(45, 212, 191, 0.14)",
  },
  addCatText: {
    color: "#2dd4bf",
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
    backgroundColor: "rgba(45, 212, 191, 0.28)",
    borderWidth: 1,
    borderColor: "rgba(110, 231, 183, 0.45)",
  },
  newCatBtnText: {
    color: "#ffffff",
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
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.14)",
  },
  dateText: {
    color: GLASS_TOKENS.textPrimary,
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
    backgroundColor: GLASS_TOKENS.coralBg,
    borderWidth: 1,
    borderColor: GLASS_TOKENS.coralBorder,
  },
  errorText: {
    color: GLASS_TOKENS.coral,
    fontSize: 12,
    fontWeight: "600",
  },
  submitWrap: {
    marginTop: 4,
  },
  submitBtn: {
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.36)",
    alignItems: "center",
    justifyContent: "center",
  },
  submitText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
})
