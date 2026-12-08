import React, { useMemo, useState } from "react"
import {
  ActivityIndicator,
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
import { Pencil, Server, X } from "lucide-react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { ApiError } from "@/api/api-error"
import {
  DEFAULT_API_BASE_URL,
  HOSTED_API_BASE_URL,
  getApiBaseUrl,
  resetApiBaseUrl,
  setApiBaseUrl,
  useApiBaseUrl,
  validateAndNormalizeApiBaseUrl,
} from "@/api/config"
import { GlassCard } from "@/components/ui/GlassCard"
import { SegmentedControl } from "@/components/ui/SegmentedControl"
import { useAuth } from "@/context/AuthContext"
import { useLiquidTheme } from "@/context/ThemeContext"
import { triggerHaptic } from "@/utils/haptics"

type AuthMode = "login" | "register"

export function AuthScreen() {
  const { login, register, isLoading } = useAuth()
  const { theme, showToast } = useLiquidTheme()
  const apiBaseUrl = useApiBaseUrl()

  const [mode, setMode] = useState<AuthMode>("login")
  const [identifier, setIdentifier] = useState("")
  const [name, setName] = useState("")
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const [apiModalOpen, setApiModalOpen] = useState(false)
  const [apiUrlDraft, setApiUrlDraft] = useState(apiBaseUrl)
  const [apiUrlError, setApiUrlError] = useState<string | null>(null)
  const [isSavingApiUrl, setIsSavingApiUrl] = useState(false)

  const apiPresets = useMemo(() => {
    const items = [{ label: "Default", url: DEFAULT_API_BASE_URL }]
    if (HOSTED_API_BASE_URL !== DEFAULT_API_BASE_URL) {
      items.push({ label: "Production", url: HOSTED_API_BASE_URL })
    }
    const localUrl =
      Platform.OS === "android"
        ? "http://10.0.2.2:3131/api"
        : "http://localhost:3131/api"
    if (!items.some((item) => item.url === localUrl)) {
      items.push({ label: "Local", url: localUrl })
    }
    return items
  }, [])

  const openApiModal = () => {
    setApiUrlDraft(apiBaseUrl)
    setApiUrlError(null)
    setApiModalOpen(true)
  }

  const closeApiModal = () => {
    if (isSavingApiUrl) return
    setApiModalOpen(false)
    setApiUrlError(null)
  }

  const handleSaveApiUrl = async () => {
    const validated = validateAndNormalizeApiBaseUrl(apiUrlDraft)
    if (!validated.ok) {
      triggerHaptic("error")
      setApiUrlError(validated.error)
      return
    }

    setIsSavingApiUrl(true)
    try {
      await setApiBaseUrl(validated.url)
      setErrorMessage(null)
      setApiModalOpen(false)
      triggerHaptic("success")
      showToast("API URL updated")
    } catch (error) {
      triggerHaptic("error")
      setApiUrlError(
        error instanceof Error ? error.message : "Could not save API URL."
      )
    } finally {
      setIsSavingApiUrl(false)
    }
  }

  const handleResetApiUrl = async () => {
    setIsSavingApiUrl(true)
    try {
      await resetApiBaseUrl()
      setErrorMessage(null)
      setApiUrlError(null)
      setApiModalOpen(false)
      triggerHaptic("success")
      showToast("API URL reset to default")
    } catch {
      triggerHaptic("error")
      setApiUrlError("Could not reset API URL.")
    } finally {
      setIsSavingApiUrl(false)
    }
  }

  const handleSubmit = async () => {
    setErrorMessage(null)

    try {
      if (mode === "login") {
        if (!identifier.trim() || password.length < 6) {
          triggerHaptic("error")
          setErrorMessage(
            "Enter your email or username and a password (min 6 chars)."
          )
          return
        }
        await login({ identifier: identifier.trim(), password })
        triggerHaptic("success")
      } else {
        if (username.trim().length < 4) {
          triggerHaptic("error")
          setErrorMessage("Username must be at least 4 characters.")
          return
        }
        if (!email.trim()) {
          triggerHaptic("error")
          setErrorMessage("Please enter a valid email address.")
          return
        }
        if (password.length < 6) {
          triggerHaptic("error")
          setErrorMessage("Password must be at least 6 characters.")
          return
        }
        if (password !== confirmPassword) {
          triggerHaptic("error")
          setErrorMessage("Passwords do not match.")
          return
        }
        await register({
          name: name.trim() || undefined,
          username: username.trim(),
          email: email.trim(),
          password,
          confirmPassword,
        })
        triggerHaptic("success")
      }
    } catch (error) {
      triggerHaptic("error")
      if (error instanceof ApiError) {
        setErrorMessage(error.getFriendlyMessage())
      } else {
        setErrorMessage(
          `Could not reach ${getApiBaseUrl()}. Make sure your API server is running.`
        )
      }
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
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandRow}>
            <View
              style={[styles.brandDot, { backgroundColor: theme.textPrimary }]}
            />
            <Text style={[styles.brandName, { color: theme.textSecondary }]}>
              Prism
            </Text>
          </View>

          <Text style={[styles.heroTitle, { color: theme.textPrimary }]}>
            {mode === "login" ? "Welcome back." : "Create your ledger."}
          </Text>
          <Text style={[styles.heroSubtitle, { color: theme.textMuted }]}>
            {mode === "login"
              ? "Sign in to sync your monthly expenses, categories, and accounts."
              : "Connects directly to your Finance Tracker API."}
          </Text>

          <GlassCard style={styles.card} contentStyle={styles.cardContent}>
            <SegmentedControl
              equalWidth
              value={mode}
              onChange={(next) => {
                setMode(next)
                setErrorMessage(null)
              }}
              options={[
                { value: "login", label: "Sign In" },
                { value: "register", label: "Create Account" },
              ]}
              style={styles.modeSwitch}
            />

            {mode === "login" ? (
              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.textSecondary }]}>
                  Email or Username
                </Text>
                <TextInput
                  value={identifier}
                  onChangeText={setIdentifier}
                  placeholder="you@example.com or username"
                  placeholderTextColor={theme.placeholder}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={inputStyle}
                />
              </View>
            ) : (
              <>
                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: theme.textSecondary }]}>
                    Display Name (optional)
                  </Text>
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="Siddarth"
                    placeholderTextColor={theme.placeholder}
                    style={inputStyle}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: theme.textSecondary }]}>
                    Username
                  </Text>
                  <TextInput
                    value={username}
                    onChangeText={setUsername}
                    placeholder="siddarth"
                    placeholderTextColor={theme.placeholder}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={inputStyle}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: theme.textSecondary }]}>
                    Email
                  </Text>
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="you@example.com"
                    placeholderTextColor={theme.placeholder}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={inputStyle}
                  />
                </View>
              </>
            )}

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                Password
              </Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={theme.placeholder}
                secureTextEntry
                autoCapitalize="none"
                style={inputStyle}
              />
            </View>

            {mode === "register" && (
              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.textSecondary }]}>
                  Confirm Password
                </Text>
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="••••••••"
                  placeholderTextColor={theme.placeholder}
                  secureTextEntry
                  autoCapitalize="none"
                  style={inputStyle}
                />
              </View>
            )}

            {errorMessage && (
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
                  {errorMessage}
                </Text>
              </View>
            )}

            <Pressable
              onPress={() => void handleSubmit()}
              disabled={isLoading}
              style={({ pressed }) => [
                styles.submitBtn,
                { backgroundColor: theme.primaryBg },
                pressed && { transform: [{ scale: 0.98 }] },
              ]}
            >
              {isLoading ? (
                <ActivityIndicator color={theme.primaryText} />
              ) : (
                <Text style={[styles.submitText, { color: theme.primaryText }]}>
                  {mode === "login" ? "Sign In" : "Create Account"}
                </Text>
              )}
            </Pressable>
          </GlassCard>

          <Pressable
            onPress={openApiModal}
            accessibilityRole="button"
            accessibilityLabel="Change API URL"
            style={({ pressed }) => [
              styles.endpointButton,
              {
                borderColor: theme.border,
                backgroundColor: theme.surface,
              },
              pressed && { opacity: 0.75 },
            ]}
          >
            <Server size={13} color={theme.textMuted} />
            <Text
              numberOfLines={1}
              ellipsizeMode="middle"
              style={[styles.endpointHint, { color: theme.textMuted }]}
            >
              API: {apiBaseUrl}
            </Text>
            <Pencil size={12} color={theme.textSecondary} />
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={apiModalOpen}
        transparent
        animationType="fade"
        onRequestClose={closeApiModal}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={[
            styles.modalBackdrop,
            { backgroundColor: theme.modalBackdrop },
          ]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={closeApiModal} />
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
              <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                API Server
              </Text>
              <Pressable
                onPress={closeApiModal}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Close API server settings"
              >
                <X size={18} color={theme.textPrimary} />
              </Pressable>
            </View>

            <Text style={[styles.modalSubtitle, { color: theme.textMuted }]}>
              Point Prism to a self-hosted or local Finance Tracker backend.
            </Text>

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                Base URL
              </Text>
              <TextInput
                value={apiUrlDraft}
                onChangeText={(text) => {
                  setApiUrlDraft(text)
                  if (apiUrlError) setApiUrlError(null)
                }}
                placeholder={DEFAULT_API_BASE_URL}
                placeholderTextColor={theme.placeholder}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                returnKeyType="done"
                onSubmitEditing={() => void handleSaveApiUrl()}
                style={inputStyle}
              />
            </View>

            <View style={styles.presetRow}>
              {apiPresets.map((preset) => {
                const active =
                  apiUrlDraft.trim().replace(/\/+$/, "") === preset.url
                return (
                  <Pressable
                    key={preset.label}
                    onPress={() => {
                      setApiUrlDraft(preset.url)
                      setApiUrlError(null)
                    }}
                    style={[
                      styles.presetChip,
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
                        styles.presetText,
                        {
                          color: active
                            ? theme.primaryText
                            : theme.textSecondary,
                        },
                      ]}
                    >
                      {preset.label}
                    </Text>
                  </Pressable>
                )
              })}
            </View>

            {apiUrlError && (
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
                  {apiUrlError}
                </Text>
              </View>
            )}

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => void handleResetApiUrl()}
                disabled={isSavingApiUrl}
                style={({ pressed }) => [
                  styles.resetBtn,
                  {
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceSubtle,
                  },
                  pressed && { opacity: 0.75 },
                ]}
              >
                <Text
                  style={[styles.resetBtnText, { color: theme.textSecondary }]}
                >
                  Reset
                </Text>
              </Pressable>

              <Pressable
                onPress={() => void handleSaveApiUrl()}
                disabled={isSavingApiUrl}
                style={({ pressed }) => [
                  styles.saveBtn,
                  { backgroundColor: theme.primaryBg },
                  pressed && { transform: [{ scale: 0.98 }] },
                ]}
              >
                {isSavingApiUrl ? (
                  <ActivityIndicator color={theme.primaryText} />
                ) : (
                  <Text
                    style={[styles.saveBtnText, { color: theme.primaryText }]}
                  >
                    Save URL
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 28,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  brandDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  brandName: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  heroTitle: {
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  heroSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 22,
  },
  card: {
    marginBottom: 14,
  },
  cardContent: {
    padding: 18,
    gap: 14,
  },
  modeSwitch: {
    marginBottom: 4,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    fontSize: 15,
  },
  errorBox: {
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 12.5,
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
  endpointButton: {
    alignSelf: "center",
    maxWidth: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 9999,
    borderWidth: 1,
  },
  endpointHint: {
    flexShrink: 1,
    fontSize: 12,
    fontWeight: "500",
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
    fontSize: 13,
    lineHeight: 18,
  },
  presetRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    borderWidth: 1,
  },
  presetText: {
    fontSize: 12,
    fontWeight: "700",
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 2,
  },
  resetBtn: {
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  resetBtnText: {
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
  saveBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },
})
