import {
  CurrencySymbols,
  type Currency,
} from "@finance-tracker/shared/constants/transactions"

const LOCALE_BY_CURRENCY: Record<Currency, string> = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "en-IE",
  GBP: "en-GB",
}

export function formatMoney(
  amount: number,
  currency: Currency = "INR",
  decimals = true
): string {
  const symbol = CurrencySymbols[currency] ?? "₹"
  const locale = LOCALE_BY_CURRENCY[currency] ?? "en-US"
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: decimals ? 2 : 0,
  }).format(Math.abs(amount))
  const sign = amount < 0 ? "-" : ""
  return `${sign}${symbol}${formatted}`
}

export function formatCompactMoney(
  amount: number,
  currency: Currency = "INR"
): string {
  const symbol = CurrencySymbols[currency] ?? "₹"
  const abs = Math.abs(amount)
  if (currency === "INR") {
    if (abs >= 100_000) return `${symbol}${(abs / 100_000).toFixed(1)}L`
    if (abs >= 1_000) return `${symbol}${(abs / 1_000).toFixed(1)}k`
    return `${symbol}${Math.round(abs)}`
  }
  if (abs >= 1_000_000) return `${symbol}${(abs / 1_000_000).toFixed(1)}M`
  if (abs >= 1_000) return `${symbol}${(abs / 1_000).toFixed(1)}k`
  return `${symbol}${Math.round(abs)}`
}

export function formatMonthLabel(year: number, monthIndex: number): string {
  const date = new Date(Date.UTC(year, monthIndex, 1))
  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
}

export function getMonthKey(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}`
}

export function parseMonthKey(monthKey: string): {
  year: number
  monthIndex: number
} {
  const [yearStr, monthStr] = monthKey.split("-")
  return {
    year: Number(yearStr),
    monthIndex: Number(monthStr) - 1,
  }
}

export function getMonthDateRange(monthKey: string): {
  startDate: string
  endDate: string
} {
  const { year, monthIndex } = parseMonthKey(monthKey)
  const start = new Date(Date.UTC(year, monthIndex, 1))
  const end = new Date(Date.UTC(year, monthIndex + 1, 0))
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  }
}

export function getPreviousMonthKey(monthKey: string): string {
  const { year, monthIndex } = parseMonthKey(monthKey)
  const prev = new Date(Date.UTC(year, monthIndex - 1, 1))
  return getMonthKey(prev.getUTCFullYear(), prev.getUTCMonth())
}

export function getRecentMonthOptions(count = 12): Array<{
  key: string
  label: string
}> {
  const now = new Date()
  return Array.from({ length: count }, (_, idx) => {
    const d = new Date(Date.UTC(now.getFullYear(), now.getMonth() - idx, 1))
    const key = getMonthKey(d.getUTCFullYear(), d.getUTCMonth())
    return {
      key,
      label: formatMonthLabel(d.getUTCFullYear(), d.getUTCMonth()),
    }
  })
}

export function formatShortTxDate(isoDate: string): string {
  const date = new Date(isoDate)
  return date.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
  })
}
