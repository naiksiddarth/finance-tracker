import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { AccountType } from "@finance-tracker/shared/constants/account"
import type { Currency } from "@finance-tracker/shared/constants/transactions"
import { apiRequest } from "@/api/client"
import type { Account, ApiEnvelope, CreditCardDetails } from "@/types/api"

export interface CreateAccountInput {
  name: string
  type: AccountType
  currency: Currency
  creditCardDetails?: CreditCardDetails
}

export interface UpdateAccountInput {
  accountId: string
  name?: string
  type?: AccountType
  currency?: Currency
  isArchived?: boolean
  initialBalance?: number
  creditCardDetails?: CreditCardDetails
}

export function useAccounts() {
  return useQuery({
    queryKey: ["accounts"],
    queryFn: async () => {
      const res =
        await apiRequest<ApiEnvelope<{ accounts: Account[] }>>("/account")
      return res.data.accounts
    },
  })
}

export function useCreateAccount() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreateAccountInput) => {
      const res = await apiRequest<ApiEnvelope<{ account: Account }>>(
        "/account",
        {
          method: "POST",
          body: JSON.stringify(input),
        }
      )
      return res.data.account
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["accounts"] })
    },
  })
}

export function useUpdateAccount() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: UpdateAccountInput) => {
      const res = await apiRequest<ApiEnvelope<{ account: Account }>>(
        "/account",
        {
          method: "PUT",
          body: JSON.stringify(input),
        }
      )
      return res.data.account
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["accounts"] }),
        queryClient.invalidateQueries({ queryKey: ["metrics"] }),
      ])
    },
  })
}
