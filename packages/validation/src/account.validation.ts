import z from "zod"
import { isValidObjectId } from "mongoose"
import { ERROR_CODES } from "@finance-tracker/shared/constants/errorCodes"
import { AccountTypeValues } from "@finance-tracker/shared/constants/account"
import { CurrencyValues } from "@finance-tracker/shared/constants/transactions"

const creditCardDetailsSchema = z.object({
  creditLimit: z.number().optional(),
  billingCycleDay: z.number().optional(),
  paymentDueDay: z.number().optional(),
  issuer: z.string().optional(),
})

const createAccountSchema = z.object({
  name: z.string().min(1),
  type: z.enum(AccountTypeValues),
  currency: z.enum(CurrencyValues),
  creditCardDetails: creditCardDetailsSchema.optional(),
})

const updateAccountSchema = z
  .strictObject({
    accountId: z.string().refine((value) => isValidObjectId(value), {
      message: ERROR_CODES.INVALID_MONGOOSE_OBJECT_ID,
    }),
    name: z.string().min(1).optional(),
    type: z.enum(AccountTypeValues).optional(),
    currency: z.enum(CurrencyValues).optional(),
    isArchived: z.boolean().optional(),
    initialBalance: z.number().optional(),
    creditCardDetails: creditCardDetailsSchema.optional(),
  })
  .refine((data) => Object.keys(data).some((key) => key !== "accountId"), {
    message: "At least one account field must be provided",
  })

export { createAccountSchema, updateAccountSchema }
