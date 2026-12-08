import { useSyncExternalStore } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import Constants from "expo-constants"
import { Platform } from "react-native"

export const HOSTED_API_BASE_URL = "https://prism.siddarthnaik.dev/api"
const API_BASE_URL_STORAGE_KEY = "@prism/api_base_url_v1"

function resolveDevHostUrl(): string {
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (
      Constants as unknown as {
        manifest2?: { extra?: { expoClient?: { hostUri?: string } } }
      }
    ).manifest2?.extra?.expoClient?.hostUri

  if (hostUri) {
    const host = hostUri.split(":")[0]
    if (host && host !== "localhost" && host !== "127.0.0.1") {
      return `http://${host}:3131/api`
    }
  }

  if (Platform.OS === "android") {
    return "http://10.0.2.2:3131/api"
  }

  return "http://localhost:3131/api"
}

const envBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim()

export const DEFAULT_API_BASE_URL = (
  envBaseUrl && envBaseUrl.length > 0
    ? envBaseUrl
    : __DEV__
      ? resolveDevHostUrl()
      : HOSTED_API_BASE_URL
).replace(/\/+$/, "")

let currentApiBaseUrl = DEFAULT_API_BASE_URL
const listeners = new Set<() => void>()

function notifyListeners() {
  for (const listener of listeners) {
    listener()
  }
}

function setCurrentApiBaseUrl(nextUrl: string) {
  if (nextUrl === currentApiBaseUrl) return
  currentApiBaseUrl = nextUrl
  notifyListeners()
}

export type ApiUrlValidationResult =
  { ok: true; url: string } | { ok: false; error: string }

export function validateAndNormalizeApiBaseUrl(
  rawUrl: string
): ApiUrlValidationResult {
  const trimmed = rawUrl.trim()
  if (!trimmed) {
    return { ok: false, error: "Please enter an API URL." }
  }

  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    return {
      ok: false,
      error: "Enter a valid URL starting with http:// or https://.",
    }
  }

  if (
    (parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
    !parsed.hostname
  ) {
    return {
      ok: false,
      error: "URL must start with http:// or https://.",
    }
  }

  return {
    ok: true,
    url: trimmed.replace(/\/+$/, ""),
  }
}

export function getApiBaseUrl(): string {
  return currentApiBaseUrl
}

export function subscribeApiBaseUrl(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useApiBaseUrl(): string {
  return useSyncExternalStore(
    subscribeApiBaseUrl,
    getApiBaseUrl,
    () => DEFAULT_API_BASE_URL
  )
}

export async function loadStoredApiBaseUrl(): Promise<string> {
  try {
    const stored = await AsyncStorage.getItem(API_BASE_URL_STORAGE_KEY)
    if (!stored) {
      setCurrentApiBaseUrl(DEFAULT_API_BASE_URL)
      return currentApiBaseUrl
    }

    const validated = validateAndNormalizeApiBaseUrl(stored)
    if (validated.ok) {
      setCurrentApiBaseUrl(validated.url)
    } else {
      await AsyncStorage.removeItem(API_BASE_URL_STORAGE_KEY)
      setCurrentApiBaseUrl(DEFAULT_API_BASE_URL)
    }
  } catch {
    setCurrentApiBaseUrl(DEFAULT_API_BASE_URL)
  }

  return currentApiBaseUrl
}

export async function setApiBaseUrl(rawUrl: string): Promise<string> {
  const validated = validateAndNormalizeApiBaseUrl(rawUrl)
  if (!validated.ok) {
    throw new Error(validated.error)
  }

  if (validated.url === DEFAULT_API_BASE_URL) {
    await AsyncStorage.removeItem(API_BASE_URL_STORAGE_KEY)
  } else {
    await AsyncStorage.setItem(API_BASE_URL_STORAGE_KEY, validated.url)
  }

  setCurrentApiBaseUrl(validated.url)
  return validated.url
}

export async function resetApiBaseUrl(): Promise<string> {
  await AsyncStorage.removeItem(API_BASE_URL_STORAGE_KEY)
  setCurrentApiBaseUrl(DEFAULT_API_BASE_URL)
  return DEFAULT_API_BASE_URL
}
