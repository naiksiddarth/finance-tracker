export const AccountType = {
  CASH: "cash",
  BANK: "bank",
  CREDIT_CARD: "credit_card",
  WALLET: "wallet",
} as const

export type AccountType = (typeof AccountType)[keyof typeof AccountType]

export const AccountTypeValues = Object.values(AccountType)
