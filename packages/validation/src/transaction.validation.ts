import z from "zod"
import { isValidObjectId } from "mongoose"
import { ERROR_CODES } from "@finance-tracker/shared/constants/errorCodes"
import {
  TransactionType,
  TransactionTypeValues,
} from "@finance-tracker/shared/constants/transactions"

const objectIdString = z.string().refine((val) => isValidObjectId(val), {
  message: ERROR_CODES.INVALID_MONGOOSE_OBJECT_ID,
})

export const CreateTransactionSchema = z
  .object({
    amount: z.number().positive(),
    account: objectIdString,
    toAccount: objectIdString.optional(),
    type: z.enum(TransactionTypeValues),
    date: z.iso.datetime({ offset: true }),
    category: objectIdString,
    description: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === TransactionType.TRANSFER) {
      if (!data.toAccount) {
        ctx.addIssue({
          code: "custom",
          path: ["toAccount"],
          message: "Destination account is required for transfers",
        })
      } else if (data.toAccount === data.account) {
        ctx.addIssue({
          code: "custom",
          path: ["toAccount"],
          message: "Source and destination accounts must be different",
        })
      }
    } else if (data.toAccount !== undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["toAccount"],
        message: "Destination account is only allowed for transfers",
      })
    }
  })

export type CreateTransaction = z.infer<typeof CreateTransactionSchema>

export const UpdateTransactionSchema = z.object({
  _id: objectIdString,
  account: objectIdString.optional(),
  toAccount: objectIdString.optional(),
  amount: z.number().positive().optional(),
  date: z.iso.datetime({ offset: true }).optional(),
  category: objectIdString.optional(),
  description: z.string().optional(),
})

export type UpdateTransaction = z.infer<typeof UpdateTransactionSchema>
