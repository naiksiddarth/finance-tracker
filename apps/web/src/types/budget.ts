import type {
  BudgetBucket,
  BudgetMode,
  BudgetStatus,
} from "@finance-tracker/shared/constants/budget"

export interface BudgetAllocations {
  need: number
  want: number
  saving: number
}

export interface BudgetBucketSummary {
  bucket: BudgetBucket
  allocation: number
  target: number
  actual: number
  allocatedCategoryCaps: number
  pctUsed: number
  status: BudgetStatus
}

export interface SavingBucketSummary extends BudgetBucketSummary {
  explicitSaved: number
  unspentSurplus: number
}

export interface CategoryBudgetRow {
  categoryId: string
  name: string
  isDefault: boolean
  bucket: BudgetBucket
  spent: number
  limit: number | null
  pctUsed: number | null
  status: BudgetStatus
}

export interface BudgetSummary {
  month: string
  mode: BudgetMode
  monthlyIncomeTarget: number | null
  actualIncome: number
  effectiveIncome: number
  actualExpense: number
  alertThresholdPct: number
  allocations: BudgetAllocations
  overall: {
    spent: number
    limit: number
    pctUsed: number
    status: BudgetStatus
  }
  buckets: {
    need: BudgetBucketSummary
    want: BudgetBucketSummary
    saving: SavingBucketSummary
  }
  categories: CategoryBudgetRow[]
}

export interface UpsertBudgetPayload {
  mode?: BudgetMode
  monthlyIncomeTarget?: number | null
  allocations?: BudgetAllocations
  alertThresholdPct?: number
  categoryRules?: Array<{
    categoryId: string
    bucket: BudgetBucket
    limit?: number | null
  }>
}

export interface PatchCategoryBudgetPayload {
  categoryId: string
  bucket?: BudgetBucket
  limit?: number | null
}
