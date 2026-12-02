import { useQuery } from "@tanstack/react-query"
import { apiRequest } from "@/api/client"
import type { ApiEnvelope, DashboardMetrics } from "@/types/api"
import { getMonthDateRange, getPreviousMonthKey } from "@/utils/format"

export function useMonthlyMetrics(monthKey: string) {
  const prevMonthKey = getPreviousMonthKey(monthKey)

  return useQuery({
    queryKey: ["metrics", monthKey],
    queryFn: async () => {
      const currentRange = getMonthDateRange(monthKey)
      const prevRange = getMonthDateRange(prevMonthKey)

      const currentQuery = new URLSearchParams(currentRange).toString()
      const prevQuery = new URLSearchParams(prevRange).toString()

      const [currentRes, prevRes] = await Promise.all([
        apiRequest<ApiEnvelope<DashboardMetrics>>(`/metrics?${currentQuery}`),
        apiRequest<ApiEnvelope<DashboardMetrics>>(`/metrics?${prevQuery}`),
      ])

      return {
        current: currentRes.data,
        previousExpense: prevRes.data.expense,
      }
    },
  })
}
