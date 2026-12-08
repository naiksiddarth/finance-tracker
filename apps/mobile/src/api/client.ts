import * as SecureStore from "expo-secure-store"
import {
  ERROR_CODES,
  type ErrorCode,
} from "@finance-tracker/shared/constants/errorCodes"
import { ApiError } from "@/api/api-error"
import { getApiBaseUrl } from "@/api/config"
import type { ApiEnvelope, User } from "@/types/api"

const ACCESS_TOKEN_KEY = "prism_access_token"
const REFRESH_TOKEN_KEY = "prism_refresh_token"

let accessTokenMemory: string | null = null
let refreshTokenMemory: string | null = null
let refreshPromise: Promise<{ accessToken: string; user: User }> | null = null
let unauthorizedListener: (() => void) | null = null

export function setUnauthorizedListener(listener: (() => void) | null) {
  unauthorizedListener = listener
}

export async function loadStoredTokens(): Promise<{
  accessToken: string | null
  refreshToken: string | null
}> {
  const [access, refresh] = await Promise.all([
    SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
  ])
  accessTokenMemory = access
  refreshTokenMemory = refresh
  return { accessToken: access, refreshToken: refresh }
}

export async function saveTokens(
  accessToken: string | null,
  refreshToken?: string | null
): Promise<void> {
  accessTokenMemory = accessToken
  if (accessToken) {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken)
  } else {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY)
  }

  if (refreshToken !== undefined) {
    refreshTokenMemory = refreshToken
    if (refreshToken) {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken)
    } else {
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY)
    }
  }
}

export function getRefreshTokenMemory() {
  return refreshTokenMemory
}

export async function clearStoredTokens(): Promise<void> {
  accessTokenMemory = null
  refreshTokenMemory = null
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
  ])
}

export async function refreshAccessToken(): Promise<{
  accessToken: string
  user: User
}> {
  if (refreshPromise) {
    return refreshPromise
  }

  const refreshToken =
    refreshTokenMemory ?? (await SecureStore.getItemAsync(REFRESH_TOKEN_KEY))

  if (!refreshToken) {
    throw new ApiError(
      401,
      ERROR_CODES.UNAUTHORIZED,
      "No refresh token stored",
      null
    )
  }

  refreshPromise = fetch(`${getApiBaseUrl()}/auth/refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refreshToken }),
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new ApiError(
          response.status,
          ERROR_CODES.UNAUTHORIZED,
          "Failed to refresh access token",
          null
        )
      }

      const payload = (await response.json()) as ApiEnvelope<{
        accessToken: string
        user: User
      }>

      await saveTokens(payload.data.accessToken)
      return payload.data
    })
    .finally(() => {
      refreshPromise = null
    })

  return refreshPromise
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  async function executeRequest() {
    const headers = new Headers(options.headers)
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json")
    }
    if (accessTokenMemory) {
      headers.set("Authorization", `Bearer ${accessTokenMemory}`)
    }

    return fetch(`${getApiBaseUrl()}${path}`, {
      ...options,
      headers,
    })
  }

  let response = await executeRequest()

  if (response.status === 401 && !path.includes("/auth/")) {
    try {
      await refreshAccessToken()
      response = await executeRequest()
    } catch {
      await clearStoredTokens()
      unauthorizedListener?.()
      throw new ApiError(
        401,
        ERROR_CODES.UNAUTHORIZED,
        "Authentication required",
        null
      )
    }
  }

  if (!response.ok) {
    const errorData = (await response.json().catch(() => null)) as {
      code?: ErrorCode
      message?: string
      data?: unknown
    } | null

    throw new ApiError(
      response.status,
      errorData?.code ?? ERROR_CODES.UNKNOWN_ERROR,
      errorData?.message ?? `HTTP error ${response.status}`,
      errorData?.data ?? null
    )
  }

  return (await response.json()) as T
}
