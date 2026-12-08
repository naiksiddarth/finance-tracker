export const CategoryType = {
  INCOME: "income",
  EXPENSE: "expense",
  TRANSFER: "transfer",
} as const

export type CategoryType = (typeof CategoryType)[keyof typeof CategoryType]

export const categoryTypeValues = Object.values(CategoryType)

export const DefaultTransferCategoryNames = {
  TRANSFER: "Account Transfer",
  REPAYMENT: "Repayment",
} as const
