import type { AccountType } from "@finance-tracker/shared/constants/account"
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
