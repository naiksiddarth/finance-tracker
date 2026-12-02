import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { LIQUID_THEMES, type LiquidTheme, type ThemeKey } from "@/theme/themes"

const PREFS_STORAGE_KEY = "@liquidy/preferences_v1"

interface StoredPreferences {
  themeKey: ThemeKey
  privacyOnLaunch: boolean
  budgetAlertEnabled: boolean
  budgetThreshold: number
}

const DEFAULT_PREFS: StoredPreferences = {
  themeKey: "teal-violet",
  privacyOnLaunch: false,
  budgetAlertEnabled: true,
  budgetThreshold: 50000,
}

interface ThemeContextValue {
  themeKey: ThemeKey
  theme: LiquidTheme
  setThemeKey: (key: ThemeKey) => void
  isMasked: boolean
  setIsMasked: (masked: boolean) => void
  toggleMasked: () => void
  privacyOnLaunch: boolean
  setPrivacyOnLaunch: (enabled: boolean) => void
  budgetAlertEnabled: boolean
  setBudgetAlertEnabled: (enabled: boolean) => void
  budgetThreshold: number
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
            parsed.themeKey && parsed.themeKey in LIQUID_THEMES
              ? parsed.themeKey
              : DEFAULT_PREFS.themeKey,
          privacyOnLaunch: Boolean(parsed.privacyOnLaunch),
          budgetAlertEnabled:
            parsed.budgetAlertEnabled ?? DEFAULT_PREFS.budgetAlertEnabled,
          budgetThreshold:
            typeof parsed.budgetThreshold === "number"
              ? parsed.budgetThreshold
              : DEFAULT_PREFS.budgetThreshold,
        }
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

  const toggleMasked = useCallback(() => {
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
        theme: LIQUID_THEMES[prefs.themeKey],
        setThemeKey,
        isMasked,
        setIsMasked,
        toggleMasked,
        privacyOnLaunch: prefs.privacyOnLaunch,
        setPrivacyOnLaunch,
        budgetAlertEnabled: prefs.budgetAlertEnabled,
        setBudgetAlertEnabled,
        budgetThreshold: prefs.budgetThreshold,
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
