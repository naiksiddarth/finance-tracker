import type { CategoryType } from "@finance-tracker/shared/constants/category"

export interface Category {
  _id: string
  name: string
  type: CategoryType
  description?: string
  isDefault: boolean
}
