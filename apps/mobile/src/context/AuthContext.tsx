import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"
import { Currency } from "@finance-tracker/shared/constants/transactions"
import {
  apiRequest,
  clearStoredTokens,
  getRefreshTokenMemory,
  loadStoredTokens,
  refreshAccessToken,
  saveTokens,
  setUnauthorizedListener,
} from "@/api/client"
import { loadStoredApiBaseUrl } from "@/api/config"
import type {
  ApiEnvelope,
  LoginCredentials,
  RegisterPayload,
  UpdateProfilePayload,
  User,
} from "@/types/api"

interface AuthPayload {
  accessToken: string
  refreshToken?: string
  userWithoutPassword: User
}

interface AuthContextValue {
  user: User | null
  currency: Currency
  isAuthenticated: boolean
  isInitialized: boolean
  isLoading: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => Promise<void>
  updateCurrency: (currency: Currency) => Promise<void>
  updateProfile: (payload: UpdateProfilePayload) => Promise<User>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    setUnauthorizedListener(() => {
      setUser(null)
    })
    return () => setUnauthorizedListener(null)
  }, [])

  useEffect(() => {
    async function bootstrap() {
      try {
        await loadStoredApiBaseUrl()
        const { accessToken, refreshToken } = await loadStoredTokens()
        if (accessToken) {
          const response = await apiRequest<ApiEnvelope<User>>("/user")
          setUser(response.data)
        } else if (refreshToken) {
          const refreshed = await refreshAccessToken()
          setUser(refreshed.user)
        }
      } catch {
        await clearStoredTokens()
        setUser(null)
      } finally {
        setIsInitialized(true)
      }
    }

    void bootstrap()
  }, [])

  const login = useCallback(async (credentials: LoginCredentials) => {
    setIsLoading(true)
    try {
      const res = await apiRequest<ApiEnvelope<AuthPayload>>("/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      })
      await saveTokens(res.data.accessToken, res.data.refreshToken ?? null)
      setUser(res.data.userWithoutPassword)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    setIsLoading(true)
    try {
      const res = await apiRequest<ApiEnvelope<AuthPayload>>("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      })
      await saveTokens(res.data.accessToken, res.data.refreshToken ?? null)
      setUser(res.data.userWithoutPassword)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    setIsLoading(true)
    try {
      const refreshToken = getRefreshTokenMemory()
      if (refreshToken) {
        await apiRequest("/auth/logout", {
          method: "POST",
          body: JSON.stringify({ refreshToken }),
        }).catch(() => undefined)
      }
    } finally {
      await clearStoredTokens()
      setUser(null)
      setIsLoading(false)
    }
  }, [])

  const updateCurrency = useCallback(async (currency: Currency) => {
    await apiRequest("/user/currency", {
      method: "PUT",
      body: JSON.stringify({ currency }),
    })
    setUser((prev) => (prev ? { ...prev, currency } : prev))
  }, [])

  const updateProfile = useCallback(async (payload: UpdateProfilePayload) => {
    const response = await apiRequest<ApiEnvelope<User>>("/user", {
      method: "PUT",
      body: JSON.stringify(payload),
    })
    setUser(response.data)
    return response.data
  }, [])

  const refreshUser = useCallback(async () => {
    const response = await apiRequest<ApiEnvelope<User>>("/user")
    setUser(response.data)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        currency: user?.currency ?? Currency.INR,
        isAuthenticated: user !== null,
        isInitialized,
        isLoading,
        login,
        register,
        logout,
        updateCurrency,
        updateProfile,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider")
  }
  return ctx
}
