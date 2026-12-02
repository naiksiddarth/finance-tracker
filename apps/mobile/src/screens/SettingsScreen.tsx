import React, { useState } from "react"
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { LogOut, Plus, X } from "lucide-react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import {
  AccountType,
  AccountTypeValues,
} from "@finance-tracker/shared/constants/account"
import {
  CurrencySymbols,
  CurrencyValues,
  type Currency,
} from "@finance-tracker/shared/constants/transactions"
import { ApiError } from "@/api/api-error"
import { GlassCard } from "@/components/ui/GlassCard"
import { GlassPill } from "@/components/ui/GlassPill"
import { useAuth } from "@/context/AuthContext"
import { useLiquidTheme } from "@/context/ThemeContext"
import { useAccounts, useCreateAccount } from "@/hooks/useAccounts"
import { GLASS_TOKENS, LIQUID_THEMES, type ThemeKey } from "@/theme/themes"
import { formatMoney } from "@/utils/format"

export function SettingsScreen() {
  const insets = useSafeAreaInsets()
  const { user, currency, updateCurrency, logout } = useAuth()
  const {
    themeKey,
    theme,
    setThemeKey,
    privacyOnLaunch,
    setPrivacyOnLaunch,
    budgetAlertEnabled,
    setBudgetAlertEnabled,
    budgetThreshold,
    showToast,
  } = useLiquidTheme()

  const { data: accounts = [] } = useAccounts()
  const createAccount = useCreateAccount()

  const [addAccountOpen, setAddAccountOpen] = useState(false)
  const [accountName, setAccountName] = useState("")
  const [accountType, setAccountType] = useState<AccountType>(AccountType.BANK)

  const displayName = user?.name || user?.username || "User"
  const avatarLetter = displayName.slice(0, 1).toUpperCase()

  const handleCurrencyChange = async (next: Currency) => {
    if (next === currency) return
    try {
      await updateCurrency(next)
      showToast(`Default currency set to ${next}`)
    } catch (err) {
      showToast(
        err instanceof ApiError
          ? err.getFriendlyMessage()
          : "Could not update currency"
      )
    }
  }

  const handleAddAccount = async () => {
    const name = accountName.trim()
    if (!name) return
    try {
      await createAccount.mutateAsync({
        name,
        type: accountType,
        currency,
      })
      setAccountName("")
      setAddAccountOpen(false)
      showToast(`Added "${name}" account`)
    } catch (err) {
      showToast(
        err instanceof ApiError
          ? err.getFriendlyMessage()
          : "Could not create account"
      )
    }
  }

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
            <Text style={styles.subtitle}>Preferences &amp; Glass Theme</Text>
            <Text style={styles.title}>Settings</Text>
          </View>

          <GlassPill contentStyle={styles.profilePill}>
            <LinearGradient
              colors={theme.accentGradient}
              style={styles.avatarDot}
            >
              <Text style={styles.avatarText}>{avatarLetter}</Text>
            </LinearGradient>
            <Text numberOfLines={1} style={styles.profileName}>
              {displayName}
            </Text>
          </GlassPill>
        </View>

        {/* Theme Picker */}
        <GlassCard style={styles.groupCard} contentStyle={styles.groupContent}>
          <Text style={styles.sectionTitleSm}>Ambient Mesh Theme</Text>
          <View style={styles.themeGrid}>
            {(Object.keys(LIQUID_THEMES) as ThemeKey[]).map((key) => {
              const item = LIQUID_THEMES[key]
              const active = key === themeKey
              return (
                <Pressable
                  key={key}
                  onPress={() => {
                    setThemeKey(key)
                    showToast("Glass theme updated")
                  }}
                  style={[styles.themeChip, active && styles.themeChipActive]}
                >
                  <LinearGradient
                    colors={item.swatchColors}
                    style={styles.swatch}
                  />
                  <Text numberOfLines={1} style={styles.themeLabel}>
                    {item.label}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </GlassCard>

        {/* Currency & Preferences */}
        <GlassCard style={styles.groupCard} contentStyle={styles.groupContent}>
          <View style={styles.settingBlock}>
            <Text style={styles.settingTitle}>Default Currency</Text>
            <Text style={styles.settingDesc}>
              Synced with your backend profile
            </Text>
            <View style={styles.currencyRow}>
              {CurrencyValues.map((c) => {
                const active = c === currency
                return (
                  <Pressable
                    key={c}
                    onPress={() => void handleCurrencyChange(c)}
                    style={[
                      styles.currencyChip,
                      active && styles.currencyChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.currencyText,
                        active && styles.currencyTextActive,
                      ]}
                    >
                      {c} ({CurrencySymbols[c]})
                    </Text>
                  </Pressable>
                )
              })}
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingTextCol}>
              <Text style={styles.settingTitle}>Privacy Mode on Launch</Text>
              <Text style={styles.settingDesc}>
                Mask hero expense as {CurrencySymbols[currency]} ••••••
              </Text>
            </View>
            <Switch
              value={privacyOnLaunch}
              onValueChange={setPrivacyOnLaunch}
              trackColor={{
                false: "rgba(255,255,255,0.16)",
                true: "rgba(45,212,191,0.55)",
              }}
              thumbColor="#ffffff"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingTextCol}>
              <Text style={styles.settingTitle}>Monthly Budget Alert</Text>
              <Text style={styles.settingDesc}>
                Flag spend above {formatMoney(budgetThreshold, currency, false)}
              </Text>
            </View>
            <Switch
              value={budgetAlertEnabled}
              onValueChange={setBudgetAlertEnabled}
              trackColor={{
                false: "rgba(255,255,255,0.16)",
                true: "rgba(45,212,191,0.55)",
              }}
              thumbColor="#ffffff"
            />
          </View>
        </GlassCard>

        {/* Accounts Overview */}
        <GlassCard style={styles.groupCard} contentStyle={styles.groupContent}>
          <View style={styles.accountsHeader}>
            <Text style={styles.sectionTitleSm}>Accounts</Text>
            <Pressable
              onPress={() => setAddAccountOpen(true)}
              style={styles.addAccBtn}
            >
              <Plus size={13} color="#2dd4bf" />
              <Text style={styles.addAccText}>Add</Text>
            </Pressable>
          </View>

          <View style={styles.accountsList}>
            {accounts.map((acc) => (
              <View key={acc._id} style={styles.accountRow}>
                <View>
                  <Text style={styles.accountName}>{acc.name}</Text>
                  <Text style={styles.accountType}>
                    {acc.type.replace("_", " ")}
                  </Text>
                </View>
                <Text style={styles.accountBalance}>
                  {formatMoney(acc.balance, acc.currency, true)}
                </Text>
              </View>
            ))}
          </View>
        </GlassCard>

        {/* Logout */}
        <Pressable onPress={() => void logout()}>
          <GlassCard borderRadius={16} contentStyle={styles.logoutCard}>
            <LogOut size={16} color={GLASS_TOKENS.coral} />
            <Text style={styles.logoutText}>Sign Out</Text>
          </GlassCard>
        </Pressable>
      </ScrollView>

      {/* Quick Add Account Modal */}
      <Modal
        visible={addAccountOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setAddAccountOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <LinearGradient
              colors={GLASS_TOKENS.drawerGradient}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.modalInner}>
              <View style={styles.modalHeader}>
                <Text style={styles.sectionTitleSm}>New Account</Text>
                <Pressable onPress={() => setAddAccountOpen(false)}>
                  <X size={18} color={GLASS_TOKENS.textPrimary} />
                </Pressable>
              </View>

              <TextInput
                value={accountName}
                onChangeText={setAccountName}
                placeholder="e.g., HDFC Savings"
                placeholderTextColor="rgba(226, 232, 240, 0.42)"
                style={styles.input}
              />

              <View style={styles.currencyRow}>
                {AccountTypeValues.map((t) => {
                  const active = t === accountType
                  return (
                    <Pressable
                      key={t}
                      onPress={() => setAccountType(t)}
                      style={[
                        styles.currencyChip,
                        active && styles.currencyChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.currencyText,
                          active && styles.currencyTextActive,
                        ]}
                      >
                        {t.replace("_", " ")}
                      </Text>
                    </Pressable>
                  )
                })}
              </View>

              <Pressable
                onPress={() => void handleAddAccount()}
                style={styles.saveAccBtn}
              >
                <LinearGradient
                  colors={theme.accentGradient}
                  style={styles.saveAccGradient}
                >
                  <Text style={styles.saveAccText}>Create Account</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
    color: GLASS_TOKENS.textSecondary,
  },
  title: {
    fontSize: 25,
    fontWeight: "800",
    color: GLASS_TOKENS.textPrimary,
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
    fontWeight: "700",
    color: "#ffffff",
  },
  profileName: {
    fontSize: 13,
    fontWeight: "600",
    color: GLASS_TOKENS.textPrimary,
  },
  groupCard: {
    marginBottom: 14,
  },
  groupContent: {
    padding: 16,
  },
  sectionTitleSm: {
    fontSize: 14.5,
    fontWeight: "600",
    color: GLASS_TOKENS.textPrimary,
  },
  themeGrid: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  themeChip: {
    flex: 1,
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.14)",
    backgroundColor: "rgba(255, 255, 255, 0.06)",
  },
  themeChipActive: {
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    borderColor: "rgba(255, 255, 255, 0.36)",
  },
  swatch: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.35)",
  },
  themeLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: GLASS_TOKENS.textSecondary,
  },
  settingBlock: {
    gap: 4,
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
    color: GLASS_TOKENS.textPrimary,
  },
  settingDesc: {
    fontSize: 12,
    color: GLASS_TOKENS.textMuted,
    marginTop: 2,
  },
  currencyRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginTop: 10,
  },
  currencyChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.16)",
    backgroundColor: "rgba(255, 255, 255, 0.07)",
  },
  currencyChipActive: {
    backgroundColor: "rgba(255, 255, 255, 0.20)",
    borderColor: "rgba(255, 255, 255, 0.42)",
  },
  currencyText: {
    fontSize: 12,
    fontWeight: "600",
    color: GLASS_TOKENS.textSecondary,
    textTransform: "capitalize",
  },
  currencyTextActive: {
    color: "#ffffff",
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.10)",
    marginVertical: 13,
  },
  accountsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  addAccBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 9999,
    backgroundColor: "rgba(45, 212, 191, 0.14)",
  },
  addAccText: {
    color: "#2dd4bf",
    fontSize: 12,
    fontWeight: "700",
  },
  accountsList: {
    gap: 10,
  },
  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  accountName: {
    fontSize: 13.5,
    fontWeight: "600",
    color: GLASS_TOKENS.textPrimary,
  },
  accountType: {
    fontSize: 11.5,
    color: GLASS_TOKENS.textMuted,
    textTransform: "capitalize",
    marginTop: 1,
  },
  accountBalance: {
    fontSize: 13.5,
    fontWeight: "700",
    color: GLASS_TOKENS.textPrimary,
    fontVariant: ["tabular-nums"],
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
    color: GLASS_TOKENS.coral,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(3, 8, 18, 0.80)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  modalCard: {
    width: "100%",
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#111c2e",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.22)",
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
  saveAccBtn: {
    marginTop: 4,
  },
  saveAccGradient: {
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
  },
  saveAccText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
})
