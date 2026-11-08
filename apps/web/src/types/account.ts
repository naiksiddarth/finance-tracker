import type { AccountType } from "@finance-tracker/shared/constants/account"
import type { Currency } from "@finance-tracker/shared/constants/transactions"

export interface Account {
  _id: string
  name: string
  type: AccountType
  currency: Currency
  balance: number
}
