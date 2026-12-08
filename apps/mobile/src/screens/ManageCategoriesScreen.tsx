import React, { useEffect, useMemo, useState } from "react"
import {
  ActivityIndicator,
  BackHandler,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native"
import { ArrowLeft, Pencil, Plus, Trash2, X } from "lucide-react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import {
  CategoryType,
  type CategoryType as CategoryTypeValue,
} from "@finance-tracker/shared/constants/category"
import { ApiError } from "@/api/api-error"
import { CategoryIcon } from "@/components/ui/CategoryIcon"
import {
  ComingSoonModal,
  type ComingSoonInfo,
} from "@/components/ui/ComingSoonModal"
import { GlassCard } from "@/components/ui/GlassCard"
import { GlassPill } from "@/components/ui/GlassPill"
import { SegmentedControl } from "@/components/ui/SegmentedControl"
import { useLiquidTheme } from "@/context/ThemeContext"
import { useCategories, useCreateCategory } from "@/hooks/useCategories"
import type { Category } from "@/types/api"
import { getCategoryVisual } from "@/utils/categories"
import { triggerHaptic } from "@/utils/haptics"

type CategoryFilter = "all" | CategoryTypeValue

interface ManageCategoriesScreenProps {
  onBack: () => void
}

export function ManageCategoriesScreen({
  onBack,
}: ManageCategoriesScreenProps) {
  const insets = useSafeAreaInsets()
  const { theme, showToast } = useLiquidTheme()

  const categoriesQuery = useCategories()
  const createCategory = useCreateCategory()

  const categories = useMemo(
    () => categoriesQuery.data ?? [],
    [categoriesQuery.data]
  )

  const [filter, setFilter] = useState<CategoryFilter>("all")
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [newName, setNewName] = useState("")
  const [newDescription, setNewDescription] = useState("")
  const [newType, setNewType] = useState<CategoryTypeValue>(
    CategoryType.EXPENSE
  )
  const [formError, setFormError] = useState<string | null>(null)
  const [comingSoonInfo, setComingSoonInfo] = useState<ComingSoonInfo | null>(
    null
  )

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

  const filteredCategories = useMemo(() => {
    const sorted = [...categories].sort((a, b) => {
      if (a.isDefault !== b.isDefault) return a.isDefault ? 1 : -1
      return a.name.localeCompare(b.name)
    })
    if (filter === "all") return sorted
    return sorted.filter((cat) => cat.type === filter)
  }, [categories, filter])

  const customCount = useMemo(
    () => categories.filter((c) => !c.isDefault).length,
    [categories]
  )

  const openAddModal = () => {
    triggerHaptic("impact")
    setNewName("")
    setNewDescription("")
    setNewType(
      filter === CategoryType.INCOME
        ? CategoryType.INCOME
        : filter === CategoryType.TRANSFER
          ? CategoryType.TRANSFER
          : CategoryType.EXPENSE
    )
    setFormError(null)
    setAddModalOpen(true)
  }

  const closeAddModal = () => {
    if (createCategory.isPending) return
    setAddModalOpen(false)
    setFormError(null)
  }

  const handleCreateCategory = async () => {
    const trimmedName = newName.trim()
    if (trimmedName.length < 3) {
      triggerHaptic("error")
      setFormError("Category name must be at least 3 characters.")
      return
    }

    setFormError(null)
    try {
      await createCategory.mutateAsync({
        name: trimmedName,
        description: newDescription.trim() || undefined,
        type: newType,
      })
      setAddModalOpen(false)
      triggerHaptic("success")
      showToast(`Added "${trimmedName}" category`)
    } catch (err) {
      triggerHaptic("error")
      setFormError(
        err instanceof ApiError
          ? err.getFriendlyMessage()
          : "Could not create category."
      )
    }
  }

  const renderCategoryCard = (cat: Category, index: number) => {
    const visual = getCategoryVisual(cat.name, cat.type, index, theme.isDark)
    const isIncome = cat.type === CategoryType.INCOME
    const isTransfer = cat.type === CategoryType.TRANSFER

    return (
      <GlassCard borderRadius={18} contentStyle={styles.cardContent}>
        <View
          style={[
            styles.iconBadge,
            {
              backgroundColor: visual.bg,
              borderColor: theme.border,
            },
          ]}
        >
          <CategoryIcon iconName={visual.iconName} color={visual.color} />
        </View>

        <View style={styles.cardInfo}>
          <View style={styles.titleRow}>
            <Text
              numberOfLines={1}
              style={[styles.catName, { color: theme.textPrimary }]}
            >
              {cat.name}
            </Text>

            <View
              style={[
                styles.badge,
                {
                  backgroundColor: isIncome
                    ? theme.positiveBg
                    : theme.surfaceSubtle,
                  borderColor: isIncome ? theme.positiveBorder : theme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  {
                    color: isIncome
                      ? theme.positive
                      : isTransfer
                        ? theme.textPrimary
                        : theme.textSecondary,
                  },
                ]}
              >
                {isIncome ? "Income" : isTransfer ? "Transfer" : "Expense"}
              </Text>
            </View>

            <View
              style={[
                styles.badge,
                {
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: theme.border,
                },
              ]}
            >
              <Text style={[styles.badgeText, { color: theme.textMuted }]}>
                {cat.isDefault ? "Default" : "Custom"}
              </Text>
            </View>
          </View>

          {cat.description ? (
            <Text
              numberOfLines={1}
              style={[styles.catDesc, { color: theme.textMuted }]}
            >
              {cat.description}
            </Text>
          ) : null}
        </View>

        {!cat.isDefault && (
          <View style={styles.cardActions}>
            <Pressable
              onPress={() =>
                setComingSoonInfo({
                  title: "Edit Category",
                  description:
                    "Renaming or updating existing categories requires backend support and is coming soon.",
                })
              }
              hitSlop={6}
              style={({ pressed }) => [
                styles.smallIconBtn,
                {
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: theme.border,
                },
                pressed && { opacity: 0.75 },
              ]}
            >
              <Pencil size={13} color={theme.textSecondary} />
            </Pressable>

            <Pressable
              onPress={() =>
                setComingSoonInfo({
                  title: "Delete Category",
                  description:
                    "Deleting custom categories requires backend support and is coming soon.",
                })
              }
              hitSlop={6}
              style={({ pressed }) => [
                styles.smallIconBtn,
                {
                  backgroundColor: theme.negativeBg,
                  borderColor: theme.negativeBorder,
                },
                pressed && { opacity: 0.75 },
              ]}
            >
              <Trash2 size={13} color={theme.negative} />
            </Pressable>
          </View>
        )}
      </GlassCard>
    )
  }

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
            accessibilityLabel="Back to Settings"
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
              {categories.length} total • {customCount} custom
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.title, { color: theme.textPrimary }]}
            >
              Manage Categories
            </Text>
          </View>
        </View>

        <GlassPill onPress={openAddModal} contentStyle={styles.addBtnContent}>
          <Plus size={14} color={theme.textPrimary} strokeWidth={2.5} />
          <Text style={[styles.addBtnText, { color: theme.textPrimary }]}>
            Add
          </Text>
        </GlassPill>
      </View>

      <SegmentedControl<CategoryFilter>
        compact
        equalWidth
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: "All" },
          { value: CategoryType.EXPENSE, label: "Expense" },
          { value: CategoryType.INCOME, label: "Income" },
          { value: CategoryType.TRANSFER, label: "Transfer" },
        ]}
        style={styles.filterBar}
      />

      {categoriesQuery.isLoading && !categoriesQuery.data ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={theme.spinnerColor} />
        </View>
      ) : (
        <FlatList
          data={filteredCategories}
          keyExtractor={(item) => item._id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            gap: 10,
            paddingBottom: Math.max(insets.bottom + 32, 40),
          }}
          refreshControl={
            <RefreshControl
              refreshing={categoriesQuery.isRefetching}
              onRefresh={() => void categoriesQuery.refetch()}
              tintColor={theme.spinnerColor}
              colors={[theme.primaryBg]}
            />
          }
          ListEmptyComponent={
            <GlassCard borderRadius={18} contentStyle={styles.emptyCard}>
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                No categories found. Tap + Add to create one.
              </Text>
            </GlassCard>
          }
          renderItem={({ item, index }) => renderCategoryCard(item, index)}
        />
      )}

      {/* Add Category Modal */}
      <Modal
        visible={addModalOpen}
        transparent
        animationType="fade"
        onRequestClose={closeAddModal}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={[
            styles.modalBackdrop,
            { backgroundColor: theme.modalBackdrop },
          ]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={closeAddModal} />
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
                <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                  New Category
                </Text>
                <Pressable onPress={closeAddModal} hitSlop={8}>
                  <X size={18} color={theme.textPrimary} />
                </Pressable>
              </View>

              <SegmentedControl<CategoryTypeValue>
                compact
                equalWidth
                value={newType}
                onChange={setNewType}
                options={[
                  { value: CategoryType.EXPENSE, label: "Expense" },
                  { value: CategoryType.INCOME, label: "Income" },
                  { value: CategoryType.TRANSFER, label: "Transfer" },
                ]}
              />

              <View style={styles.fieldGroup}>
                <Text
                  style={[styles.fieldLabel, { color: theme.textSecondary }]}
                >
                  Category Name
                </Text>
                <TextInput
                  value={newName}
                  onChangeText={(text) => {
                    setNewName(text)
                    if (formError) setFormError(null)
                  }}
                  placeholder="e.g., Subscriptions or Freelance"
                  placeholderTextColor={theme.placeholder}
                  maxLength={32}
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
                  Description (optional)
                </Text>
                <TextInput
                  value={newDescription}
                  onChangeText={setNewDescription}
                  placeholder="e.g., Streaming & software renewals"
                  placeholderTextColor={theme.placeholder}
                  maxLength={60}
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

              {formError && (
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
                    {formError}
                  </Text>
                </View>
              )}

              <Pressable
                onPress={() => void handleCreateCategory()}
                disabled={createCategory.isPending}
                style={({ pressed }) => [
                  styles.saveBtn,
                  { backgroundColor: theme.primaryBg },
                  pressed && { transform: [{ scale: 0.98 }] },
                ]}
              >
                {createCategory.isPending ? (
                  <ActivityIndicator color={theme.primaryText} />
                ) : (
                  <Text
                    style={[styles.saveBtnText, { color: theme.primaryText }]}
                  >
                    Create Category
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <ComingSoonModal
        info={comingSoonInfo}
        onClose={() => setComingSoonInfo(null)}
      />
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
    gap: 10,
    marginBottom: 14,
  },
  headerLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minWidth: 0,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: "500",
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.4,
    marginTop: 1,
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
  filterBar: {
    marginBottom: 14,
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
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cardInfo: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  catName: {
    fontSize: 14.5,
    fontWeight: "700",
    flexShrink: 1,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 9999,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: "700",
  },
  catDesc: {
    fontSize: 11.5,
  },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  smallIconBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  modalCard: {
    width: "100%",
    borderRadius: 24,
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
  errorBox: {
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 12,
    fontWeight: "600",
  },
  saveBtn: {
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
})
