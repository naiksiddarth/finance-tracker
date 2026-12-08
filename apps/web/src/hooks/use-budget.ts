import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiRequest } from "@/api/client"
import { TRANSACTIONS_CHANGED_EVENT } from "@/lib/transactions"
import type {
  BudgetSummary,
  PatchCategoryBudgetPayload,
  UpsertBudgetPayload,
} from "@/types/budget"

export function useBudget(monthKey?: string) {
  const queryClient = useQueryClient()

  React.useEffect(() => {
    const handleTxChanged = () => {
      void queryClient.invalidateQueries({ queryKey: ["budget"] })
    }
    window.addEventListener(TRANSACTIONS_CHANGED_EVENT, handleTxChanged)
    return () => {
      window.removeEventListener(TRANSACTIONS_CHANGED_EVENT, handleTxChanged)
    }
  }, [queryClient])

  return useQuery({
    queryKey: ["budget", monthKey ?? "current"],
    queryFn: async () => {
      const qs = monthKey ? `?month=${encodeURIComponent(monthKey)}` : ""
      const response = await apiRequest<{ data: BudgetSummary }>(`/budget${qs}`)
      return response.data
    },
  })
}

export function useUpsertBudget(monthKey?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: UpsertBudgetPayload) => {
      const qs = monthKey ? `?month=${encodeURIComponent(monthKey)}` : ""
      const response = await apiRequest<{ data: BudgetSummary }>(
        `/budget${qs}`,
        {
          method: "PUT",
          body: JSON.stringify(payload),
        }
      )
      return response.data
    },
    onSuccess: (summary) => {
      queryClient.setQueryData(["budget", monthKey ?? "current"], summary)
      void queryClient.invalidateQueries({ queryKey: ["budget"] })
    },
  })
}

export function usePatchCategoryBudget(monthKey?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: PatchCategoryBudgetPayload) => {
      const qs = monthKey ? `?month=${encodeURIComponent(monthKey)}` : ""
      const response = await apiRequest<{ data: BudgetSummary }>(
        `/budget/category${qs}`,
        {
          method: "PATCH",
          body: JSON.stringify(payload),
        }
      )
      return response.data
    },
    onSuccess: (summary) => {
      queryClient.setQueryData(["budget", monthKey ?? "current"], summary)
      void queryClient.invalidateQueries({ queryKey: ["budget"] })
    },
  })
}
