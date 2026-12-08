import { Category, type ICategory } from "@finance-tracker/db/category"
import {
  CategoryType,
  DefaultTransferCategoryNames,
} from "../enums/category.enums.ts"

let defaultCategories: ICategory[] = []

const BUILTIN_TRANSFER_CATEGORIES = [
  {
    name: DefaultTransferCategoryNames.TRANSFER,
    description: "Transfer money between your own accounts",
    type: CategoryType.TRANSFER,
  },
  {
    name: DefaultTransferCategoryNames.REPAYMENT,
    description: "Credit card or debt repayment from another account",
    type: CategoryType.TRANSFER,
  },
] as const

export async function ensureDefaultCategories() {
  await Promise.all(
    BUILTIN_TRANSFER_CATEGORIES.map((cat) =>
      Category.findOneAndUpdate(
        { name: cat.name, isDefault: true },
        {
          $setOnInsert: {
            name: cat.name,
            description: cat.description,
            type: cat.type,
            isDefault: true,
          },
        },
        { upsert: true }
      )
    )
  )

  return loadDefaultCategories()
}

export async function loadDefaultCategories() {
  defaultCategories = await Category.find({
    isDefault: true,
  }).lean()

  return defaultCategories
}

export function getDefaultCategories() {
  return defaultCategories
}
