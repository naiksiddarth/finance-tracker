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
