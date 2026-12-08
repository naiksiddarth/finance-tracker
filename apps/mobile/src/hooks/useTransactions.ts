import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { TransactionType } from "@finance-tracker/shared/constants/transactions"
import { apiRequest } from "@/api/client"
import type { ApiEnvelope, ApiTransaction } from "@/types/api"

export interface CreateTransactionInput {
  amount: number
  account: string
  toAccount?: string
  type: TransactionType
  date: string
  category: string
  description?: string
}

export interface UpdateTransactionInput {
  _id: string
  account?: string
  toAccount?: string
  amount?: number
  date?: string
  category?: string
  description?: string
}

export function useTransactions() {
  return useQuery({
    queryKey: ["transactions"],
    queryFn: async () => {
      const res =
        await apiRequest<ApiEnvelope<ApiTransaction[]>>("/transaction")
      return res.data
    },
  })
}

export function useCreateTransaction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreateTransactionInput) => {
      const res = await apiRequest<ApiEnvelope<ApiTransaction>>(
        "/transaction",
        {
          method: "POST",
          body: JSON.stringify(input),
        }
      )
      return res.data
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["transactions"] }),
        queryClient.invalidateQueries({ queryKey: ["metrics"] }),
        queryClient.invalidateQueries({ queryKey: ["accounts"] }),
        queryClient.invalidateQueries({ queryKey: ["budget"] }),
      ])
    },
  })
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: UpdateTransactionInput) => {
      const res = await apiRequest<ApiEnvelope<ApiTransaction>>(
        "/transaction",
        {
          method: "PUT",
          body: JSON.stringify(input),
        }
      )
      return res.data
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["transactions"] }),
        queryClient.invalidateQueries({ queryKey: ["metrics"] }),
        queryClient.invalidateQueries({ queryKey: ["accounts"] }),
        queryClient.invalidateQueries({ queryKey: ["budget"] }),
      ])
    },
  })
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest<ApiEnvelope<ApiTransaction>>(
        "/transaction",
        {
          method: "DELETE",
          body: JSON.stringify({ _id: id }),
        }
      )
      return res.data
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["transactions"] }),
        queryClient.invalidateQueries({ queryKey: ["metrics"] }),
        queryClient.invalidateQueries({ queryKey: ["accounts"] }),
        queryClient.invalidateQueries({ queryKey: ["budget"] }),
      ])
    },
  })
}
