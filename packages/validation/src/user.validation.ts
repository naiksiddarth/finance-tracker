import z from "zod"
import { CurrencyValues } from "@finance-tracker/shared/constants/transactions"
import { GenderValues } from "@finance-tracker/shared/constants/gender"

export const updateCurrencySchema = z.object({
  currency: z.enum(CurrencyValues),
})

export const updateUserProfileSchema = z
  .strictObject({
    name: z.string().trim().min(1).optional(),
    age: z.number().int().nonnegative().optional(),
    gender: z.enum(GenderValues).optional(),
    countryCode: z.string().optional(),
    phoneNumber: z.string().optional(),
    profilePicture: z.string().min(1).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one profile field must be provided",
  })
