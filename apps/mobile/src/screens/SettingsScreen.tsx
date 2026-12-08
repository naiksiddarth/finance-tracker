import React from "react"
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native"
import { LogOut, Moon, Sun } from "lucide-react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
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
