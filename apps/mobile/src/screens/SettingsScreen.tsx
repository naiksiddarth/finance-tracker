import React from "react"
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native"
import {
  ChevronRight,
  LogOut,
  Palette,
  PieChart,
  Tag,
  UserPen,
} from "lucide-react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { CurrencySymbols } from "@finance-tracker/shared/constants/transactions"
import { GlassCard } from "@/components/ui/GlassCard"
import { GlassPill } from "@/components/ui/GlassPill"
import { useAuth } from "@/context/AuthContext"
import { useLiquidTheme } from "@/context/ThemeContext"
import { APP_THEMES } from "@/theme/themes"
import { formatMoney } from "@/utils/format"
import { HAPTIC_MODE_OPTIONS, triggerHaptic } from "@/utils/haptics"

interface SettingsScreenProps {
  onOpenUpdateProfile: () => void
  onOpenManageCategories: () => void
  onOpenAppearance: () => void
  onOpenBudgets: () => void
}

export function SettingsScreen({
  onOpenUpdateProfile,
  onOpenManageCategories,
  onOpenAppearance,
  onOpenBudgets,
}: SettingsScreenProps) {
  const insets = useSafeAreaInsets()
  const { user, currency, logout } = useAuth()
  const {
    themeKey,
    theme,
    privacyOnLaunch,
    setPrivacyOnLaunch,
    budgetAlertEnabled,
    setBudgetAlertEnabled,
    budgetThreshold,
    hapticMode,
  } = useLiquidTheme()

  const displayName = user?.name || user?.username || "User"
  const avatarLetter = displayName.slice(0, 1).toUpperCase()
  const hapticLabel =
    HAPTIC_MODE_OPTIONS.find((item) => item.value === hapticMode)?.label ??
    "Standard"

  return (
    <View style={styles.flex}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(insets.top + 8, 20),
            paddingBottom: Math.max(insets.bottom + 94, 110),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Preferences &amp; Appearance
            </Text>
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              Settings
            </Text>
          </View>

          <GlassPill
            onPress={onOpenUpdateProfile}
            contentStyle={styles.profilePill}
          >
            <View
              style={[styles.avatarDot, { backgroundColor: theme.primaryBg }]}
            >
              <Text style={[styles.avatarText, { color: theme.primaryText }]}>
                {avatarLetter}
              </Text>
            </View>
            <Text
              numberOfLines={1}
              style={[styles.profileName, { color: theme.textPrimary }]}
            >
              {displayName}
            </Text>
          </GlassPill>
        </View>

        {/* Theme & Haptics */}
        <Pressable
          onPress={() => {
            triggerHaptic("selection")
            onOpenAppearance()
          }}
          style={({ pressed }) => [pressed && { opacity: 0.78 }]}
        >
          <GlassCard
            style={styles.groupCard}
            contentStyle={styles.profileActionContent}
          >
            <View
              style={[
                styles.profileActionIcon,
                {
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: theme.border,
                },
              ]}
            >
              <Palette size={18} color={theme.textPrimary} />
            </View>
            <View style={styles.settingTextCol}>
              <Text style={[styles.settingTitle, { color: theme.textPrimary }]}>
                Theme &amp; Haptics
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.settingDesc, { color: theme.textMuted }]}
              >
                {APP_THEMES[themeKey].label} theme • {hapticLabel} haptics
              </Text>
            </View>
            <ChevronRight size={18} color={theme.textMuted} />
          </GlassCard>
        </Pressable>

        {/* Account & Categories */}
        <GlassCard style={styles.groupCard}>
          <Pressable
            onPress={onOpenUpdateProfile}
            style={({ pressed }) => [
              styles.profileActionContent,
              pressed && { opacity: 0.75 },
            ]}
          >
            <View
              style={[
                styles.profileActionIcon,
                {
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: theme.border,
                },
              ]}
            >
              <UserPen size={18} color={theme.textPrimary} />
            </View>
            <View style={styles.settingTextCol}>
              <Text style={[styles.settingTitle, { color: theme.textPrimary }]}>
                Update Profile
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.settingDesc, { color: theme.textMuted }]}
              >
                {displayName} • {currency} ({CurrencySymbols[currency]})
              </Text>
            </View>
            <ChevronRight size={18} color={theme.textMuted} />
          </Pressable>

          <View
            style={[styles.menuDivider, { backgroundColor: theme.border }]}
          />

          <Pressable
            onPress={onOpenManageCategories}
            style={({ pressed }) => [
              styles.profileActionContent,
              pressed && { opacity: 0.75 },
            ]}
          >
            <View
              style={[
                styles.profileActionIcon,
                {
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: theme.border,
                },
              ]}
            >
              <Tag size={18} color={theme.textPrimary} />
            </View>
            <View style={styles.settingTextCol}>
              <Text style={[styles.settingTitle, { color: theme.textPrimary }]}>
                Manage Categories
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.settingDesc, { color: theme.textMuted }]}
              >
                View and add expense or income categories
              </Text>
            </View>
            <ChevronRight size={18} color={theme.textMuted} />
          </Pressable>

          <View
            style={[styles.menuDivider, { backgroundColor: theme.border }]}
          />

          <Pressable
            onPress={() => {
              triggerHaptic("selection")
              onOpenBudgets()
            }}
            style={({ pressed }) => [
              styles.profileActionContent,
              pressed && { opacity: 0.75 },
            ]}
          >
            <View
              style={[
                styles.profileActionIcon,
                {
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: theme.border,
                },
              ]}
            >
              <PieChart size={18} color={theme.textPrimary} />
            </View>
            <View style={styles.settingTextCol}>
              <Text style={[styles.settingTitle, { color: theme.textPrimary }]}>
                Budgets &amp; Limits
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.settingDesc, { color: theme.textMuted }]}
              >
                50/30/20 Needs, Wants &amp; Savings + category caps
              </Text>
            </View>
            <ChevronRight size={18} color={theme.textMuted} />
          </Pressable>
        </GlassCard>

        {/* Preferences */}
        <GlassCard style={styles.groupCard} contentStyle={styles.groupContent}>
          <View style={styles.settingRow}>
            <View style={styles.settingTextCol}>
              <Text style={[styles.settingTitle, { color: theme.textPrimary }]}>
                Privacy Mode on Launch
              </Text>
              <Text style={[styles.settingDesc, { color: theme.textMuted }]}>
                Mask hero expense as {CurrencySymbols[currency]} ••••••
              </Text>
            </View>
            <Switch
              value={privacyOnLaunch}
              onValueChange={(next) => {
                triggerHaptic("selection")
                setPrivacyOnLaunch(next)
              }}
              trackColor={{
                false: theme.border,
                true: theme.positive,
              }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <View style={styles.settingRow}>
            <View style={styles.settingTextCol}>
              <Text style={[styles.settingTitle, { color: theme.textPrimary }]}>
                Monthly Budget Alert
              </Text>
              <Text style={[styles.settingDesc, { color: theme.textMuted }]}>
                Flag spend above {formatMoney(budgetThreshold, currency, false)}
              </Text>
            </View>
            <Switch
              value={budgetAlertEnabled}
              onValueChange={(next) => {
                triggerHaptic("selection")
                setBudgetAlertEnabled(next)
              }}
              trackColor={{
                false: theme.border,
                true: theme.positive,
              }}
              thumbColor="#FFFFFF"
            />
          </View>
        </GlassCard>

        {/* Logout */}
        <Pressable onPress={() => void logout()}>
          <GlassCard borderRadius={16} contentStyle={styles.logoutCard}>
            <LogOut size={16} color={theme.negative} />
            <Text style={[styles.logoutText, { color: theme.negative }]}>
              Sign Out
            </Text>
          </GlassCard>
        </Pressable>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 18,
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
  profilePill: {
    paddingVertical: 5,
    paddingLeft: 6,
    paddingRight: 12,
    gap: 8,
    maxWidth: 150,
  },
  avatarDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 12,
    fontWeight: "800",
  },
  profileName: {
    fontSize: 13,
    fontWeight: "600",
  },
  groupCard: {
    marginBottom: 14,
  },
  groupContent: {
    padding: 16,
  },
  profileActionContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuDivider: {
    height: 1,
    marginHorizontal: 16,
  },
  profileActionIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  settingTextCol: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  settingDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: 13,
  },
  logoutCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
  },
  logoutText: {
    fontSize: 14.5,
    fontWeight: "700",
  },
})
