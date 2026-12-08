import type { AccountType } from "@finance-tracker/shared/constants/account"
import type {
  BudgetBucket,
  BudgetMode,
  BudgetStatus,
} from "@finance-tracker/shared/constants/budget"
import type { CategoryType } from "@finance-tracker/shared/constants/category"
import type { ErrorCode } from "@finance-tracker/shared/constants/errorCodes"
import type { Gender } from "@finance-tracker/shared/constants/gender"
import type {
  Currency,
  TransactionType,
} from "@finance-tracker/shared/constants/transactions"

export interface User {
  _id: string
  username: string
  name?: string
  email: string
  age?: number
  gender?: Gender
  countryCode?: string
  phoneNumber?: string
  currency: Currency
  profilePicture?: string
}

export interface UpdateProfilePayload {
  name?: string
  age?: number
  gender?: Gender
  countryCode?: string
  phoneNumber?: string
  profilePicture?: string
}

export interface LoginCredentials {
  identifier: string
  password: string
}

export interface RegisterPayload {
  name?: string
  username: string
  email: string
  password: string
  confirmPassword: string
}

export interface Category {
  _id: string
  name: string
  description?: string
  isDefault: boolean
  type: CategoryType
  bucket?: BudgetBucket
}

export interface CreditCardDetails {
  creditLimit?: number
  billingCycleDay?: number
  paymentDueDay?: number
  issuer?: string
}

export interface Account {
  _id: string
  name: string
  type: AccountType
  balance: number
  initialBalance?: number
  currency: Currency
  isArchived?: boolean
  creditCardDetails?: CreditCardDetails
}

export interface ApiTransaction {
  _id: string
  user: string
  account: string
  toAccount?: string
  amount: number
  type: TransactionType
  category: string
  description?: string
  date: string
  createdAt?: string
  updatedAt?: string
}

export interface MetricsCategorySummary {
  categoryId: string
  amount: number
}

export interface MetricsPeriodSummary {
  label: string
  income: number
  expense: number
  netCashFlow: number
  categories?: MetricsCategorySummary[]
}

export interface DashboardMetrics {
  income: number
  expense: number
  netCashFlow: number
  totalBalance: number
  cashFlowSummary: {
    period: "week" | "month"
    summary: MetricsPeriodSummary[]
  }
}

export interface ApiEnvelope<T> {
  statusCode: number
  data: T
  message: string
  success: boolean
  code?: ErrorCode
}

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
