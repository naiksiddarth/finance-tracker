import Constants from "expo-constants"
import { Platform } from "react-native"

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

export const API_BASE_URL = (
  envBaseUrl && envBaseUrl.length > 0 ? envBaseUrl : resolveDevHostUrl()
).replace(/\/+$/, "")
