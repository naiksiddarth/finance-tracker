import React, { useState } from "react"
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { ApiError } from "@/api/api-error"
import { API_BASE_URL } from "@/api/config"
import { GlassCard } from "@/components/ui/GlassCard"
import { SegmentedControl } from "@/components/ui/SegmentedControl"
import { useAuth } from "@/context/AuthContext"
import { useLiquidTheme } from "@/context/ThemeContext"

type AuthMode = "login" | "register"

export function AuthScreen() {
  const { login, register, isLoading } = useAuth()
  const { theme } = useLiquidTheme()

  const [mode, setMode] = useState<AuthMode>("login")
  const [identifier, setIdentifier] = useState("")
  const [name, setName] = useState("")
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleSubmit = async () => {
    setErrorMessage(null)

    try {
      if (mode === "login") {
        if (!identifier.trim() || password.length < 6) {
          setErrorMessage(
            "Enter your email or username and a password (min 6 chars)."
          )
          return
        }
        await login({ identifier: identifier.trim(), password })
      } else {
        if (username.trim().length < 4) {
          setErrorMessage("Username must be at least 4 characters.")
          return
        }
        if (!email.trim()) {
          setErrorMessage("Please enter a valid email address.")
          return
        }
        if (password.length < 6) {
          setErrorMessage("Password must be at least 6 characters.")
          return
        }
        if (password !== confirmPassword) {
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
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.getFriendlyMessage())
      } else {
        setErrorMessage(
          `Could not reach ${API_BASE_URL}. Make sure your API server is running.`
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
              Liquidy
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

          <Text style={[styles.endpointHint, { color: theme.textMuted }]}>
            API: {API_BASE_URL}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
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
  endpointHint: {
    textAlign: "center",
    fontSize: 11.5,
  },
})
