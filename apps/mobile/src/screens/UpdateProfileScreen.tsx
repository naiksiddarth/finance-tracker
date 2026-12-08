import React, { useEffect, useState } from "react"
import {
  ActivityIndicator,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native"
import { ArrowLeft } from "lucide-react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import {
  GenderValues,
  type Gender,
} from "@finance-tracker/shared/constants/gender"
import {
  CurrencySymbols,
  CurrencyValues,
  type Currency,
} from "@finance-tracker/shared/constants/transactions"
import { ApiError } from "@/api/api-error"
import { GlassCard } from "@/components/ui/GlassCard"
import { useAuth } from "@/context/AuthContext"
import { useLiquidTheme } from "@/context/ThemeContext"
import type { UpdateProfilePayload } from "@/types/api"
import { triggerHaptic } from "@/utils/haptics"

interface UpdateProfileScreenProps {
  onBack: () => void
}

const GENDER_LABELS: Record<Gender, string> = {
  male: "Male",
  female: "Female",
  other: "Other",
}

export function UpdateProfileScreen({ onBack }: UpdateProfileScreenProps) {
  const insets = useSafeAreaInsets()
  const { user, currency, updateCurrency, updateProfile } = useAuth()
  const { theme, showToast } = useLiquidTheme()

  const [name, setName] = useState(user?.name ?? "")
  const [ageText, setAgeText] = useState(
    user?.age !== undefined ? String(user.age) : ""
  )
  const [gender, setGender] = useState<Gender | undefined>(user?.gender)
  const [countryCode, setCountryCode] = useState(user?.countryCode ?? "")
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber ?? "")
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>(currency)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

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

  const displayName = user?.name || user?.username || "User"
  const avatarLetter = displayName.slice(0, 1).toUpperCase()

  const hasProfileChanges =
    name.trim() !== (user?.name ?? "").trim() ||
    ageText.trim() !== (user?.age !== undefined ? String(user.age) : "") ||
    gender !== user?.gender ||
    countryCode.trim() !== (user?.countryCode ?? "").trim() ||
    phoneNumber.trim() !== (user?.phoneNumber ?? "").trim()

  const hasCurrencyChange = selectedCurrency !== currency
  const hasAnyChange = hasProfileChanges || hasCurrencyChange

  const handleSave = async () => {
    setErrorMsg(null)

    const trimmedName = name.trim()
    const previousName = (user?.name ?? "").trim()
    if (previousName.length > 0 && trimmedName.length === 0) {
      triggerHaptic("error")
      setErrorMsg("Name cannot be empty.")
      return
    }

    const trimmedAge = ageText.trim()
    let parsedAge: number | undefined
    if (trimmedAge.length > 0) {
      const numericAge = Number(trimmedAge)
      if (!Number.isInteger(numericAge) || numericAge < 0) {
        triggerHaptic("error")
        setErrorMsg("Age must be a whole number (0 or greater).")
        return
      }
      parsedAge = numericAge
    } else if (user?.age !== undefined) {
      triggerHaptic("error")
      setErrorMsg("Age cannot be cleared once set.")
      return
    }

    const payload: UpdateProfilePayload = {}
    if (trimmedName !== previousName && trimmedName.length > 0) {
      payload.name = trimmedName
    }
    if (parsedAge !== undefined && parsedAge !== user?.age) {
      payload.age = parsedAge
    }
    if (gender !== undefined && gender !== user?.gender) {
      payload.gender = gender
    }

    const trimmedCountryCode = countryCode.trim()
    if (trimmedCountryCode !== (user?.countryCode ?? "").trim()) {
      payload.countryCode = trimmedCountryCode
    }

    const trimmedPhone = phoneNumber.trim()
    if (trimmedPhone !== (user?.phoneNumber ?? "").trim()) {
      payload.phoneNumber = trimmedPhone
    }

    const hasPayload = Object.keys(payload).length > 0
    if (!hasPayload && !hasCurrencyChange) {
      showToast("No changes to save")
      return
    }

    setIsSaving(true)
    try {
      const tasks: Array<Promise<unknown>> = []
      if (hasPayload) {
        tasks.push(updateProfile(payload))
      }
      if (hasCurrencyChange) {
        tasks.push(updateCurrency(selectedCurrency))
      }
      await Promise.all(tasks)
      triggerHaptic("success")
      showToast("Profile updated")
    } catch (err) {
      triggerHaptic("error")
      setErrorMsg(
        err instanceof ApiError
          ? err.getFriendlyMessage()
          : "Could not update profile."
      )
    } finally {
      setIsSaving(false)
    }
  }

  const inputStyle = [
    styles.input,
    {
      borderColor: theme.border,
      backgroundColor: theme.surfaceSubtle,
      color: theme.textPrimary,
    },
  ]

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.flex}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(insets.top + 8, 20),
            paddingBottom: Math.max(insets.bottom + 32, 40),
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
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
              Account &amp; Currency
            </Text>
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              Update Profile
            </Text>
          </View>
        </View>

        {/* Identity Card */}
        <GlassCard style={styles.card} contentStyle={styles.identityContent}>
          <View
            style={[styles.avatarCircle, { backgroundColor: theme.primaryBg }]}
          >
            <Text style={[styles.avatarText, { color: theme.primaryText }]}>
              {avatarLetter}
            </Text>
          </View>
          <View style={styles.identityInfo}>
            <Text
              numberOfLines={1}
              style={[styles.identityName, { color: theme.textPrimary }]}
            >
              {displayName}
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.identityMeta, { color: theme.textMuted }]}
            >
              @{user?.username} • {user?.email}
            </Text>
          </View>
        </GlassCard>

        {/* Personal Details */}
        <GlassCard style={styles.card} contentStyle={styles.formCardContent}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            Personal Details
          </Text>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
              Full Name
            </Text>
            <TextInput
              value={name}
              onChangeText={(text) => {
                setName(text)
                if (errorMsg) setErrorMsg(null)
              }}
              placeholder="e.g., Siddarth Naik"
              placeholderTextColor={theme.placeholder}
              maxLength={60}
              style={inputStyle}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
              Age
            </Text>
            <TextInput
              value={ageText}
              onChangeText={(text) => {
                setAgeText(text)
                if (errorMsg) setErrorMsg(null)
              }}
              placeholder="e.g., 25"
              placeholderTextColor={theme.placeholder}
              keyboardType="number-pad"
              maxLength={3}
              style={inputStyle}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
              Gender
            </Text>
            <View style={styles.chipRow}>
              {GenderValues.map((g) => {
                const active = g === gender
                return (
                  <Pressable
                    key={g}
                    onPress={() => {
                      setGender(g)
                      if (errorMsg) setErrorMsg(null)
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
                      {GENDER_LABELS[g]}
                    </Text>
                  </Pressable>
                )
              })}
            </View>
          </View>

          <View style={styles.phoneRow}>
            <View style={[styles.fieldGroup, styles.countryCol]}>
              <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                Code
              </Text>
              <TextInput
                value={countryCode}
                onChangeText={(text) => {
                  setCountryCode(text)
                  if (errorMsg) setErrorMsg(null)
                }}
                placeholder="+91"
                placeholderTextColor={theme.placeholder}
                keyboardType="phone-pad"
                maxLength={6}
                style={inputStyle}
              />
            </View>

            <View style={[styles.fieldGroup, styles.phoneCol]}>
              <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                Phone Number
              </Text>
              <TextInput
                value={phoneNumber}
                onChangeText={(text) => {
                  setPhoneNumber(text)
                  if (errorMsg) setErrorMsg(null)
                }}
                placeholder="9876543210"
                placeholderTextColor={theme.placeholder}
                keyboardType="phone-pad"
                maxLength={20}
                style={inputStyle}
              />
            </View>
          </View>
        </GlassCard>

        {/* Default Currency */}
        <GlassCard style={styles.card} contentStyle={styles.formCardContent}>
          <View style={styles.currencyHeader}>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Default Currency
            </Text>
            <Text style={[styles.fieldDesc, { color: theme.textMuted }]}>
              Synced with your backend profile
            </Text>
          </View>

          <View style={styles.chipRow}>
            {CurrencyValues.map((c) => {
              const active = c === selectedCurrency
              return (
                <Pressable
                  key={c}
                  onPress={() => {
                    setSelectedCurrency(c)
                    if (errorMsg) setErrorMsg(null)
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
                    {c} ({CurrencySymbols[c]})
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </GlassCard>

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
          disabled={isSaving || !hasAnyChange}
          style={({ pressed }) => [
            styles.saveBtn,
            {
              backgroundColor: theme.primaryBg,
              opacity: isSaving || !hasAnyChange ? 0.5 : 1,
            },
            pressed && hasAnyChange && { transform: [{ scale: 0.98 }] },
          ]}
        >
          {isSaving ? (
            <ActivityIndicator color={theme.primaryText} />
          ) : (
            <Text style={[styles.saveBtnText, { color: theme.primaryText }]}>
              Save Changes
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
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
    gap: 12,
    marginBottom: 18,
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
  },
  subtitle: {
    fontSize: 13.5,
    fontWeight: "500",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginTop: 1,
  },
  card: {
    marginBottom: 14,
  },
  identityContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "800",
  },
  identityInfo: {
    flex: 1,
    minWidth: 0,
  },
  identityName: {
    fontSize: 16,
    fontWeight: "700",
  },
  identityMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  formCardContent: {
    padding: 16,
    gap: 13,
  },
  sectionTitle: {
    fontSize: 14.5,
    fontWeight: "700",
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  fieldDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  currencyHeader: {
    gap: 2,
  },
  input: {
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    fontSize: 14.5,
  },
  phoneRow: {
    flexDirection: "row",
    gap: 10,
  },
  countryCol: {
    flex: 1,
  },
  phoneCol: {
    flex: 2.3,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  errorBox: {
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  saveBtn: {
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: "700",
  },
})
