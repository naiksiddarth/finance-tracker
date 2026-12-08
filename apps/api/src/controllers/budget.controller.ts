import mongoose from "mongoose"
import {
  Budget,
  type IBudget,
  type IBudgetCategoryRule,
} from "@finance-tracker/db/budget"
import { Category, type ICategory } from "@finance-tracker/db/category"
import { Metric } from "@finance-tracker/db/metrics"
import { calculateMetricForMonth } from "@finance-tracker/db/transaction"
import { getDefaultCategories } from "@finance-tracker/shared/cache/category"
import {
  BudgetBucket,
  BudgetMode,
  BudgetStatus,
  type BudgetBucket as BudgetBucketType,
  type BudgetStatus as BudgetStatusType,
} from "@finance-tracker/shared/constants/budget"
import { CategoryType } from "@finance-tracker/shared/constants/category"
import { ERROR_CODES } from "@finance-tracker/shared/constants/errorCodes"
import { budgetQuerySchema } from "@finance-tracker/validation/budget"
import { AppError } from "../utils/api-errors.ts"
import { ApiResponse } from "../utils/api-response.ts"
import { asyncHandler } from "../utils/async-handler.ts"

const NEED_KEYWORDS = [
  "rent",
  "hous",
  "mortgage",
  "grocer",
  "food",
  "bill",
  "util",
  "electric",
  "water",
  "internet",
  "health",
  "med",
  "insur",
  "transport",
  "fuel",
  "commute",
  "educ",
]

const SAVING_KEYWORDS = [
  "saving",
  "invest",
  "sip",
  "mutual",
  "emergency",
  "deposit",
  "retire",
]

function inferDefaultBucket(name: string): BudgetBucketType {
  const lower = name.toLowerCase()
  if (SAVING_KEYWORDS.some((kw) => lower.includes(kw))) {
    return BudgetBucket.SAVING
  }
  if (NEED_KEYWORDS.some((kw) => lower.includes(kw))) {
    return BudgetBucket.NEED
  }
  return BudgetBucket.WANT
}

function resolveMonthWindow(monthParam?: string): {
  monthKey: string
  monthStart: Date
} {
  if (monthParam) {
    const [yearStr, monthStr] = monthParam.split("-")
    const year = Number(yearStr)
    const monthIndex = Number(monthStr) - 1
    return {
      monthKey: monthParam,
      monthStart: new Date(Date.UTC(year, monthIndex, 1)),
    }
  }

  const now = new Date()
  const year = now.getUTCFullYear()
  const monthIndex = now.getUTCMonth()
  const monthKey = `${year}-${String(monthIndex + 1).padStart(2, "0")}`
  return {
    monthKey,
    monthStart: new Date(Date.UTC(year, monthIndex, 1)),
  }
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100
}

function getSpendStatus(
  spent: number,
  limit: number,
  alertThresholdPct: number
): { pctUsed: number; status: BudgetStatusType } {
  if (limit <= 0) {
    return {
      pctUsed: spent > 0 ? 100 : 0,
      status: spent > 0 ? BudgetStatus.EXCEEDED : BudgetStatus.ON_TRACK,
    }
  }

  const pctUsed = Math.round((spent / limit) * 100)
  if (spent > limit) {
    return { pctUsed, status: BudgetStatus.EXCEEDED }
  }
  if (pctUsed >= alertThresholdPct) {
    return { pctUsed, status: BudgetStatus.WARNING }
  }
  return { pctUsed, status: BudgetStatus.ON_TRACK }
}

async function getUserExpenseCategories(userId: mongoose.Types.ObjectId) {
  const defaultCategories = getDefaultCategories()
  const userDefinedCategories = await Category.find({ userId }).lean()
  const merged = [...defaultCategories, ...userDefinedCategories] as ICategory[]
  return merged.filter((cat) => cat.type === CategoryType.EXPENSE)
}

async function buildBudgetSummary(
  userId: mongoose.Types.ObjectId,
  budget: Pick<
    IBudget,
    | "mode"
    | "monthlyIncomeTarget"
    | "allocations"
    | "alertThresholdPct"
    | "categoryRules"
  >,
  monthKey: string,
  monthStart: Date
) {
  const [expenseCategories, storedMetric] = await Promise.all([
    getUserExpenseCategories(userId),
    Metric.findOne({ user: userId, month: monthStart }).lean(),
  ])

  const metric =
    storedMetric ?? (await calculateMetricForMonth(userId, monthStart))

  const actualIncome = metric?.income ?? 0
  const actualExpense = metric?.expense ?? 0
  const effectiveIncome =
    budget.mode === BudgetMode.PERCENTAGE
      ? (budget.monthlyIncomeTarget ?? actualIncome)
      : actualIncome

  const spentByCategory = new Map<string, number>()
  for (const period of metric?.weeklySummary ?? []) {
    for (const item of period.categories ?? []) {
      const catId = String(item.categoryId)
      spentByCategory.set(
        catId,
        (spentByCategory.get(catId) ?? 0) + item.amount
      )
    }
  }

  const ruleByCategoryId = new Map(
    budget.categoryRules.map((rule) => [String(rule.categoryId), rule])
  )

  const bucketSpent: Record<BudgetBucketType, number> = {
    [BudgetBucket.NEED]: 0,
    [BudgetBucket.WANT]: 0,
    [BudgetBucket.SAVING]: 0,
  }

  const categoryCapTotals: Record<BudgetBucketType, number> = {
    [BudgetBucket.NEED]: 0,
    [BudgetBucket.WANT]: 0,
    [BudgetBucket.SAVING]: 0,
  }

  const categories = expenseCategories.map((cat) => {
    const id = String(cat._id)
    const rule = ruleByCategoryId.get(id)
    const bucket = rule?.bucket ?? cat.bucket ?? inferDefaultBucket(cat.name)
    const limit = typeof rule?.limit === "number" ? rule.limit : null
    const spent = roundMoney(spentByCategory.get(id) ?? 0)

    bucketSpent[bucket] = roundMoney(bucketSpent[bucket] + spent)
    if (limit !== null) {
      categoryCapTotals[bucket] = roundMoney(categoryCapTotals[bucket] + limit)
    }

    const limitProgress =
      limit !== null
        ? getSpendStatus(spent, limit, budget.alertThresholdPct)
        : null

    return {
      categoryId: id,
      name: cat.name,
      isDefault: Boolean(cat.isDefault),
      bucket,
      spent,
      limit,
      pctUsed: limitProgress?.pctUsed ?? null,
      status: limitProgress?.status ?? BudgetStatus.ON_TRACK,
    }
  })

  const needTarget =
    budget.mode === BudgetMode.PERCENTAGE
      ? roundMoney((effectiveIncome * budget.allocations.need) / 100)
      : roundMoney(budget.allocations.need)
  const wantTarget =
    budget.mode === BudgetMode.PERCENTAGE
      ? roundMoney((effectiveIncome * budget.allocations.want) / 100)
      : roundMoney(budget.allocations.want)
  const savingTarget =
    budget.mode === BudgetMode.PERCENTAGE
      ? roundMoney((effectiveIncome * budget.allocations.saving) / 100)
      : roundMoney(budget.allocations.saving)

  const needSpent = bucketSpent[BudgetBucket.NEED]
  const wantSpent = bucketSpent[BudgetBucket.WANT]
  const explicitSaved = bucketSpent[BudgetBucket.SAVING]
  const unspentSurplus = roundMoney(
    Math.max(0, actualIncome - needSpent - wantSpent - explicitSaved)
  )
  const totalSaved = roundMoney(explicitSaved + unspentSurplus)

  const needProgress = getSpendStatus(
    needSpent,
    needTarget,
    budget.alertThresholdPct
  )
  const wantProgress = getSpendStatus(
    wantSpent,
    wantTarget,
    budget.alertThresholdPct
  )
  const savingPct =
    savingTarget > 0
      ? Math.round((totalSaved / savingTarget) * 100)
      : totalSaved > 0
        ? 100
        : 0
  const savingStatus: BudgetStatusType =
    savingTarget > 0 && totalSaved < savingTarget
      ? BudgetStatus.WARNING
      : BudgetStatus.ON_TRACK

  const overallSpendLimit = roundMoney(needTarget + wantTarget)
  const overallSpendActual = roundMoney(needSpent + wantSpent)
  const overallSpendProgress = getSpendStatus(
    overallSpendActual,
    overallSpendLimit,
    budget.alertThresholdPct
  )

  return {
    month: monthKey,
    mode: budget.mode,
    monthlyIncomeTarget: budget.monthlyIncomeTarget ?? null,
    actualIncome: roundMoney(actualIncome),
    effectiveIncome: roundMoney(effectiveIncome),
    actualExpense: roundMoney(actualExpense),
    alertThresholdPct: budget.alertThresholdPct,
    allocations: {
      need: budget.allocations.need,
      want: budget.allocations.want,
      saving: budget.allocations.saving,
    },
    overall: {
      spent: overallSpendActual,
      limit: overallSpendLimit,
      pctUsed: overallSpendProgress.pctUsed,
      status: overallSpendProgress.status,
    },
    buckets: {
      need: {
        bucket: BudgetBucket.NEED,
        allocation: budget.allocations.need,
        target: needTarget,
        actual: needSpent,
        allocatedCategoryCaps: categoryCapTotals[BudgetBucket.NEED],
        pctUsed: needProgress.pctUsed,
        status: needProgress.status,
      },
      want: {
        bucket: BudgetBucket.WANT,
        allocation: budget.allocations.want,
        target: wantTarget,
        actual: wantSpent,
        allocatedCategoryCaps: categoryCapTotals[BudgetBucket.WANT],
        pctUsed: wantProgress.pctUsed,
        status: wantProgress.status,
      },
      saving: {
        bucket: BudgetBucket.SAVING,
        allocation: budget.allocations.saving,
        target: savingTarget,
        actual: totalSaved,
        explicitSaved,
        unspentSurplus,
        allocatedCategoryCaps: categoryCapTotals[BudgetBucket.SAVING],
        pctUsed: savingPct,
        status: savingStatus,
      },
    },
    categories,
  }
}

const DEFAULT_BUDGET_CONFIG: Pick<
  IBudget,
  | "mode"
  | "monthlyIncomeTarget"
  | "allocations"
  | "alertThresholdPct"
  | "categoryRules"
> = {
  mode: BudgetMode.PERCENTAGE,
  monthlyIncomeTarget: null,
  allocations: { need: 50, want: 30, saving: 20 },
  alertThresholdPct: 80,
  categoryRules: [],
}

const getBudget = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user!._id)
  const { month } = budgetQuerySchema.parse(req.query)
  const { monthKey, monthStart } = resolveMonthWindow(month)

  const existingBudget = await Budget.findOne({ userId }).lean<IBudget | null>()
  const summary = await buildBudgetSummary(
    userId,
    existingBudget ?? DEFAULT_BUDGET_CONFIG,
    monthKey,
    monthStart
  )

  return res
    .status(200)
    .json(new ApiResponse(200, summary, "Budget fetched successfully"))
})

const upsertBudget = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user!._id)
  const { month } = budgetQuerySchema.parse(req.query)
  const { monthKey, monthStart } = resolveMonthWindow(month)

  const {
    mode,
    monthlyIncomeTarget,
    allocations,
    alertThresholdPct,
    categoryRules,
  } = req.body

  const expenseCategories = await getUserExpenseCategories(userId)
  const validCategoryIds = new Set(
    expenseCategories.map((cat) => String(cat._id))
  )

  let sanitizedRules: IBudgetCategoryRule[] | undefined
  if (Array.isArray(categoryRules)) {
    sanitizedRules = []
    for (const rule of categoryRules) {
      if (!validCategoryIds.has(rule.categoryId)) {
        throw new AppError(404, ERROR_CODES.NOT_FOUND, "Category not found")
      }
      sanitizedRules.push({
        categoryId: new mongoose.Types.ObjectId(rule.categoryId),
        bucket: rule.bucket,
        ...(typeof rule.limit === "number" ? { limit: rule.limit } : {}),
      })
    }
  }

  const updateFields: Record<string, unknown> = {
    userId,
    mode,
    allocations,
    ...(monthlyIncomeTarget !== undefined ? { monthlyIncomeTarget } : {}),
    ...(alertThresholdPct !== undefined ? { alertThresholdPct } : {}),
    ...(sanitizedRules !== undefined ? { categoryRules: sanitizedRules } : {}),
  }

  const savedBudget = await Budget.findOneAndUpdate(
    { userId },
    { $set: updateFields },
    {
      upsert: true,
      returnDocument: "after",
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  ).lean<IBudget | null>()

  if (!savedBudget) {
    throw new AppError(
      500,
      ERROR_CODES.INTERNAL_SERVER_ERROR,
      "Failed to save budget"
    )
  }

  const summary = await buildBudgetSummary(
    userId,
    savedBudget,
    monthKey,
    monthStart
  )

  return res
    .status(200)
    .json(new ApiResponse(200, summary, "Budget saved successfully"))
})

const patchCategoryBudget = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user!._id)
  const { month } = budgetQuerySchema.parse(req.query)
  const { monthKey, monthStart } = resolveMonthWindow(month)
  const { categoryId, bucket, limit } = req.body

  const expenseCategories = await getUserExpenseCategories(userId)
  const targetCategory = expenseCategories.find(
    (cat) => String(cat._id) === categoryId
  )
  if (!targetCategory) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "Category not found")
  }

  let budgetDoc = await Budget.findOne({ userId })
  if (!budgetDoc) {
    budgetDoc = new Budget({
      userId,
      ...DEFAULT_BUDGET_CONFIG,
    })
  }

  const existingIndex = budgetDoc.categoryRules.findIndex(
    (rule: IBudgetCategoryRule) => String(rule.categoryId) === categoryId
  )

  const currentRule =
    existingIndex >= 0 ? budgetDoc.categoryRules[existingIndex] : null
  const nextBucket =
    bucket ??
    currentRule?.bucket ??
    targetCategory.bucket ??
    inferDefaultBucket(targetCategory.name)

  const nextLimit =
    limit === null
      ? undefined
      : limit !== undefined
        ? limit
        : currentRule?.limit

  const nextRule: IBudgetCategoryRule = {
    categoryId: new mongoose.Types.ObjectId(categoryId),
    bucket: nextBucket,
    ...(typeof nextLimit === "number" ? { limit: nextLimit } : {}),
  }

  if (existingIndex >= 0) {
    budgetDoc.categoryRules[existingIndex] = nextRule
  } else {
    budgetDoc.categoryRules.push(nextRule)
  }

  await budgetDoc.save()

  const summary = await buildBudgetSummary(
    userId,
    budgetDoc.toObject(),
    monthKey,
    monthStart
  )

  return res
    .status(200)
    .json(new ApiResponse(200, summary, "Category budget updated successfully"))
})

export { getBudget, upsertBudget, patchCategoryBudget }
