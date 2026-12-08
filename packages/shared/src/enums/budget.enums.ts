export const BudgetBucket = {
  NEED: "need",
  WANT: "want",
  SAVING: "saving",
} as const

export type BudgetBucket = (typeof BudgetBucket)[keyof typeof BudgetBucket]

export const BudgetBucketValues = Object.values(BudgetBucket)

export const BudgetMode = {
  PERCENTAGE: "percentage",
  FIXED: "fixed",
} as const

export type BudgetMode = (typeof BudgetMode)[keyof typeof BudgetMode]

export const BudgetModeValues = Object.values(BudgetMode)

export const BudgetStatus = {
  ON_TRACK: "on_track",
  WARNING: "warning",
  EXCEEDED: "exceeded",
} as const

export type BudgetStatus = (typeof BudgetStatus)[keyof typeof BudgetStatus]

export const BudgetStatusValues = Object.values(BudgetStatus)
