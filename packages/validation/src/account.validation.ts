import z from "zod"
import { ERROR_CODES } from "@finance-tracker/shared/constants/errorCodes"
import { AccountTypeValues } from "@finance-tracker/shared/constants/account"
import { CurrencyValues } from "@finance-tracker/shared/constants/transactions"

const createAccountSchema = z.object({
  name: z.string().min(1),
  type: z.enum(AccountTypeValues),
  currency: z.enum(CurrencyValues),
  creditCardDetails: z
    .object({
      creditLimit: z.number().optional(),
      billingCycleDay: z.number().optional(),
      paymentDueDay: z.number().optional(),
      issuer: z.string().optional(),
    })
    .optional(),
})

export { createAccountSchema }
