import { asyncHandler } from "../utils/async-handler.ts"
import { ApiResponse } from "../utils/api-response.ts"
import { AppError } from "../utils/api-errors.ts"
import { ERROR_CODES } from "@finance-tracker/shared/constants/errorCodes"

import { Account } from "@finance-tracker/db/account"
import { AccountType } from "@finance-tracker/shared/constants/account"

const getAccounts = asyncHandler(async (req, res) => {
  if (!req.user?._id) {
    throw new AppError(401, ERROR_CODES.UNAUTHORIZED, "Unauthorized")
  }
  const accounts = await Account.find({ userId: req.user?._id }).lean()

  if (accounts.length === 0) {
    const defaultAccount = await Account.create({
      userId: req.user._id,
      name: "Cash",
      type: AccountType.CASH,
    })

    return res.json(
      new ApiResponse(
        201,
        { accounts: [defaultAccount.toObject()] },
        "Accounts fetched successfully"
      )
    )
  }

  return res.json(
    new ApiResponse(200, { accounts }, "Accounts fetched successfully")
  )
})

const createAccount = asyncHandler(async (req, res) => {
  if (!req.user?._id) {
    throw new AppError(401, ERROR_CODES.UNAUTHORIZED, "Unauthorized")
  }

  const account = await Account.create({
    ...req.body, //alredy validated
    userId: req.user?._id,
  })

  res.json(new ApiResponse(201, { account }, "Account created successfully"))
})

const updateAccount = asyncHandler(async (req, res) => {
  if (!req.user?._id) {
    throw new AppError(401, ERROR_CODES.UNAUTHORIZED, "Unauthorized")
  }
  const { accountId, ...updateData } = req.body
  const account = await Account.findOneAndUpdate(
    { _id: accountId, userId: req.user._id },
    updateData,
    { returnDocument: "after", runValidators: true }
  )

  if (!account) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "Account not found")
  }

  res.json(new ApiResponse(200, { account }, "Account updated successfully"))
})

export { getAccounts, createAccount, updateAccount }
