import z from "zod"
import { categoryTypeValues } from "@finance-tracker/shared/constants/category"
import { BudgetBucketValues } from "@finance-tracker/shared/constants/budget"

export const categorySchema = z.object({
  name: z.string().min(3, "Name is required"),
  description: z.string().optional(),
  type: z.enum(categoryTypeValues, {
    message: "Type is required",
  }),
  bucket: z.enum(BudgetBucketValues).optional(),
})
