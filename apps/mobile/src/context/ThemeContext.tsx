import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { APP_THEMES, type AppTheme, type ThemeKey } from "@/theme/themes"
import {
  isHapticMode,
  setCurrentHapticMode,
  triggerHaptic,
  type HapticMode,
} from "@/utils/haptics"

const PREFS_STORAGE_KEY = "@prism/preferences_v1"

interface StoredPreferences {
  themeKey: ThemeKey
  privacyOnLaunch: boolean
  budgetAlertEnabled: boolean
  budgetThreshold: number
  hapticMode: HapticMode
}

const DEFAULT_PREFS: StoredPreferences = {
  themeKey: "dark",
  privacyOnLaunch: false,
  budgetAlertEnabled: true,
  budgetThreshold: 50000,
  hapticMode: "standard",
}

interface ThemeContextValue {
  themeKey: ThemeKey
  theme: AppTheme
  setThemeKey: (key: ThemeKey) => void
  isMasked: boolean
  setIsMasked: (masked: boolean) => void
  toggleMasked: () => void
  privacyOnLaunch: boolean
  setPrivacyOnLaunch: (enabled: boolean) => void
  budgetAlertEnabled: boolean
  setBudgetAlertEnabled: (enabled: boolean) => void
  budgetThreshold: number
  hapticMode: HapticMode
  setHapticMode: (mode: HapticMode) => void
  toastMessage: string | null
  showToast: (message: string) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<StoredPreferences>(DEFAULT_PREFS)
  const [isMasked, setIsMasked] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const toastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    AsyncStorage.getItem(PREFS_STORAGE_KEY)
      .then((raw) => {
        if (!raw) return
        const parsed = JSON.parse(raw) as Partial<StoredPreferences>
        const next: StoredPreferences = {
          themeKey:
            parsed.themeKey === "light" || parsed.themeKey === "dark"
              ? parsed.themeKey
              : DEFAULT_PREFS.themeKey,
          privacyOnLaunch: Boolean(parsed.privacyOnLaunch),
          budgetAlertEnabled:
            parsed.budgetAlertEnabled ?? DEFAULT_PREFS.budgetAlertEnabled,
          budgetThreshold:
            typeof parsed.budgetThreshold === "number"
              ? parsed.budgetThreshold
              : DEFAULT_PREFS.budgetThreshold,
          hapticMode: isHapticMode(parsed.hapticMode)
            ? parsed.hapticMode
            : DEFAULT_PREFS.hapticMode,
        }
        setCurrentHapticMode(next.hapticMode)
        setPrefs(next)
        if (next.privacyOnLaunch) {
          setIsMasked(true)
        }
      })
      .catch(() => undefined)
  }, [])

  const updatePrefs = useCallback(
    (updater: (prev: StoredPreferences) => StoredPreferences) => {
      setPrefs((prev) => {
        const next = updater(prev)
        void AsyncStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next))
        return next
      })
    },
    []
  )

  const setThemeKey = useCallback(
    (themeKey: ThemeKey) => {
      updatePrefs((prev) => ({ ...prev, themeKey }))
    },
    [updatePrefs]
  )

  const setPrivacyOnLaunch = useCallback(
    (privacyOnLaunch: boolean) => {
      updatePrefs((prev) => ({ ...prev, privacyOnLaunch }))
      setIsMasked(privacyOnLaunch)
    },
    [updatePrefs]
  )

  const setBudgetAlertEnabled = useCallback(
    (budgetAlertEnabled: boolean) => {
      updatePrefs((prev) => ({ ...prev, budgetAlertEnabled }))
    },
    [updatePrefs]
  )

  const setHapticMode = useCallback(
    (hapticMode: HapticMode) => {
      setCurrentHapticMode(hapticMode)
      updatePrefs((prev) => ({ ...prev, hapticMode }))
    },
    [updatePrefs]
  )

  const toggleMasked = useCallback(() => {
    triggerHaptic("selection")
    setIsMasked((prev) => !prev)
  }, [])

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null)
    }, 2400)
  }, [])

  return (
    <ThemeContext.Provider
      value={{
        themeKey: prefs.themeKey,
        theme: APP_THEMES[prefs.themeKey],
        setThemeKey,
        isMasked,
        setIsMasked,
        toggleMasked,
        privacyOnLaunch: prefs.privacyOnLaunch,
        setPrivacyOnLaunch,
        budgetAlertEnabled: prefs.budgetAlertEnabled,
        setBudgetAlertEnabled,
        budgetThreshold: prefs.budgetThreshold,
        hapticMode: prefs.hapticMode,
        setHapticMode,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export function useLiquidTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error("useLiquidTheme must be used inside ThemeProvider")
  }
  return ctx
}
