import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiRequest } from "@/api/client"
import type {
  ApiEnvelope,
  BudgetSummary,
  PatchCategoryBudgetPayload,
  UpsertBudgetPayload,
} from "@/types/api"

export function useBudget(monthKey?: string) {
  return useQuery({
    queryKey: ["budget", monthKey ?? "current"],
    queryFn: async () => {
      const qs = monthKey ? `?month=${encodeURIComponent(monthKey)}` : ""
      const res = await apiRequest<ApiEnvelope<BudgetSummary>>(`/budget${qs}`)
      return res.data
    },
  })
}

export function useUpsertBudget(monthKey?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: UpsertBudgetPayload) => {
      const qs = monthKey ? `?month=${encodeURIComponent(monthKey)}` : ""
      const res = await apiRequest<ApiEnvelope<BudgetSummary>>(`/budget${qs}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      })
      return res.data
    },
    onSuccess: (summary) => {
      queryClient.setQueryData(["budget", monthKey ?? "current"], summary)
      queryClient.invalidateQueries({ queryKey: ["budget"] })
    },
  })
}

export function usePatchCategoryBudget(monthKey?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: PatchCategoryBudgetPayload) => {
      const qs = monthKey ? `?month=${encodeURIComponent(monthKey)}` : ""
      const res = await apiRequest<ApiEnvelope<BudgetSummary>>(
        `/budget/category${qs}`,
        {
          method: "PATCH",
          body: JSON.stringify(payload),
        }
      )
      return res.data
    },
    onSuccess: (summary) => {
      queryClient.setQueryData(["budget", monthKey ?? "current"], summary)
      queryClient.invalidateQueries({ queryKey: ["budget"] })
    },
  })
}
