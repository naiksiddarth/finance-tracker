import { useQuery } from "@tanstack/react-query"
import { apiRequest } from "@/api/client"
import type { Account } from "@/types/account"

export function useAccounts() {
  return useQuery({
    queryKey: ["accounts"],
    queryFn: async () => {
      const response = await apiRequest<{ data: { accounts: Account[] } }>(
        "/account"
      )
      return response.data.accounts
    },
  })
}
