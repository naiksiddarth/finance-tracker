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
import { LogOut, Moon, Plus, Sun, X } from "lucide-react-native"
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
import { APP_THEMES, type ThemeKey } from "@/theme/themes"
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
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Preferences &amp; Appearance
            </Text>
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              Settings
            </Text>
          </View>

          <GlassPill contentStyle={styles.profilePill}>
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

        {/* Appearance Picker */}
        <GlassCard style={styles.groupCard} contentStyle={styles.groupContent}>
          <Text style={[styles.sectionTitleSm, { color: theme.textPrimary }]}>
            Appearance
          </Text>
          <View style={styles.themeGrid}>
            {(Object.keys(APP_THEMES) as ThemeKey[]).map((key) => {
              const item = APP_THEMES[key]
              const active = key === themeKey
              return (
                <Pressable
                  key={key}
                  onPress={() => {
                    setThemeKey(key)
                    showToast(`${item.label} theme enabled`)
                  }}
                  style={[
                    styles.themeChip,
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
                  {key === "dark" ? (
                    <Moon
                      size={18}
                      color={active ? theme.primaryText : theme.textPrimary}
                    />
                  ) : (
                    <Sun
                      size={18}
                      color={active ? theme.primaryText : theme.textPrimary}
                    />
                  )}
                  <Text
                    style={[
                      styles.themeLabel,
                      {
                        color: active ? theme.primaryText : theme.textSecondary,
                      },
                    ]}
                  >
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
            <Text style={[styles.settingTitle, { color: theme.textPrimary }]}>
              Default Currency
            </Text>
            <Text style={[styles.settingDesc, { color: theme.textMuted }]}>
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
                        styles.currencyText,
                        {
                          color: active
                            ? theme.primaryText
                            : theme.textSecondary,
                        },
                      ]}
                    >
                      {c} ({CurrencySymbols[c]})
                    </Text>
                  </Pressable>
                )
              })}
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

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
              onValueChange={setPrivacyOnLaunch}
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
              onValueChange={setBudgetAlertEnabled}
              trackColor={{
                false: theme.border,
                true: theme.positive,
              }}
              thumbColor="#FFFFFF"
            />
          </View>
        </GlassCard>

        {/* Accounts Overview */}
        <GlassCard style={styles.groupCard} contentStyle={styles.groupContent}>
          <View style={styles.accountsHeader}>
            <Text style={[styles.sectionTitleSm, { color: theme.textPrimary }]}>
              Accounts
            </Text>
            <Pressable
              onPress={() => setAddAccountOpen(true)}
              style={[
                styles.addAccBtn,
                {
                  backgroundColor: theme.primaryBg,
                },
              ]}
            >
              <Plus size={13} color={theme.primaryText} />
              <Text style={[styles.addAccText, { color: theme.primaryText }]}>
                Add
              </Text>
            </Pressable>
          </View>

          <View style={styles.accountsList}>
            {accounts.map((acc) => (
              <View key={acc._id} style={styles.accountRow}>
                <View>
                  <Text
                    style={[styles.accountName, { color: theme.textPrimary }]}
                  >
                    {acc.name}
                  </Text>
                  <Text
                    style={[styles.accountType, { color: theme.textMuted }]}
                  >
                    {acc.type.replace("_", " ")}
                  </Text>
                </View>
                <Text
                  style={[styles.accountBalance, { color: theme.textPrimary }]}
                >
                  {formatMoney(acc.balance, acc.currency, true)}
                </Text>
              </View>
            ))}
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

      {/* Quick Add Account Modal */}
      <Modal
        visible={addAccountOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setAddAccountOpen(false)}
      >
        <View
          style={[
            styles.modalBackdrop,
            { backgroundColor: theme.modalBackdrop },
          ]}
        >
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
                <Text
                  style={[styles.sectionTitleSm, { color: theme.textPrimary }]}
                >
                  New Account
                </Text>
                <Pressable onPress={() => setAddAccountOpen(false)}>
                  <X size={18} color={theme.textPrimary} />
                </Pressable>
              </View>

              <TextInput
                value={accountName}
                onChangeText={setAccountName}
                placeholder="e.g., HDFC Savings"
                placeholderTextColor={theme.placeholder}
                style={[
                  styles.input,
                  {
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceSubtle,
                    color: theme.textPrimary,
                  },
                ]}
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
                          styles.currencyText,
                          {
                            color: active
                              ? theme.primaryText
                              : theme.textSecondary,
                          },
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
                style={[
                  styles.saveAccBtn,
                  { backgroundColor: theme.primaryBg },
                ]}
              >
                <Text
                  style={[styles.saveAccText, { color: theme.primaryText }]}
                >
                  Create Account
                </Text>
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
  sectionTitleSm: {
    fontSize: 14.5,
    fontWeight: "700",
  },
  themeGrid: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  themeChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  themeLabel: {
    fontSize: 13,
    fontWeight: "700",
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
  },
  settingDesc: {
    fontSize: 12,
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
  },
  currencyText: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  divider: {
    height: 1,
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
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9999,
  },
  addAccText: {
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
  },
  accountType: {
    fontSize: 11.5,
    textTransform: "capitalize",
    marginTop: 1,
  },
  accountBalance: {
    fontSize: 13.5,
    fontWeight: "700",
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
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  modalCard: {
    width: "100%",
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
  input: {
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    fontSize: 14.5,
  },
  saveAccBtn: {
    marginTop: 4,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
  },
  saveAccText: {
    fontSize: 14,
    fontWeight: "700",
  },
})
