import z from "zod"
import { isValidObjectId } from "mongoose"
import { ERROR_CODES } from "@finance-tracker/shared/constants/errorCodes"
import {
  BudgetBucketValues,
  BudgetMode,
  BudgetModeValues,
} from "@finance-tracker/shared/constants/budget"

const objectIdSchema = z.string().refine((value) => isValidObjectId(value), {
  message: ERROR_CODES.INVALID_MONGOOSE_OBJECT_ID,
})

export const budgetQuerySchema = z.object({
  month: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "month must be in YYYY-MM format")
    .optional(),
})

export const budgetCategoryRuleSchema = z.strictObject({
  categoryId: objectIdSchema,
  bucket: z.enum(BudgetBucketValues),
  limit: z.number().nonnegative().nullable().optional(),
})

export const upsertBudgetSchema = z
  .strictObject({
    mode: z.enum(BudgetModeValues),
    monthlyIncomeTarget: z.number().nonnegative().nullable().optional(),
    allocations: z.strictObject({
      need: z.number().nonnegative(),
      want: z.number().nonnegative(),
      saving: z.number().nonnegative(),
    }),
    alertThresholdPct: z.number().int().min(1).max(100).optional(),
    categoryRules: z.array(budgetCategoryRuleSchema).optional(),
  })
  .refine(
    (data) => {
      if (data.mode !== BudgetMode.PERCENTAGE) return true
      const sum =
        data.allocations.need + data.allocations.want + data.allocations.saving
      return Math.abs(sum - 100) < 0.001
    },
    {
      message: "Need, Want, and Saving percentages must add up to 100%",
      path: ["allocations"],
    }
  )
  .refine(
    (data) => {
      if (!data.categoryRules) return true
      const seen = new Set<string>()
      for (const rule of data.categoryRules) {
        if (seen.has(rule.categoryId)) return false
        seen.add(rule.categoryId)
      }
      return true
    },
    {
      message: "Duplicate categoryId entries are not allowed",
      path: ["categoryRules"],
    }
  )

export const patchCategoryBudgetSchema = z
  .strictObject({
    categoryId: objectIdSchema,
    bucket: z.enum(BudgetBucketValues).optional(),
    limit: z.number().nonnegative().nullable().optional(),
  })
  .refine(
    (data) => data.bucket !== undefined || data.limit !== undefined,
    {
      message: "Either bucket or limit must be provided",
    }
  )

export type BudgetQuery = z.infer<typeof budgetQuerySchema>
export type UpsertBudgetInput = z.infer<typeof upsertBudgetSchema>
export type PatchCategoryBudgetInput = z.infer<typeof patchCategoryBudgetSchema>
