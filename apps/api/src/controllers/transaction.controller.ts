import mongoose from "mongoose"

import { asyncHandler } from "../utils/async-handler.ts"
import { ApiResponse } from "../utils/api-response.ts"
import { AppError } from "../utils/api-errors.ts"
import { ERROR_CODES } from "@finance-tracker/shared/constants/errorCodes"
import { TransactionType } from "@finance-tracker/shared/constants/transactions"
import {
  Transaction,
  updateMetric,
  type ITransaction,
} from "@finance-tracker/db/transaction"
import type {
  CreateTransaction,
  UpdateTransaction,
} from "@finance-tracker/validation/transaction"
import { Account } from "@finance-tracker/db/account"

type TransactionDocument = mongoose.HydratedDocument<ITransaction>

async function applyTransferBalanceChange(
  userId: mongoose.Types.ObjectId | string | undefined,
  fromAccountId: mongoose.Types.ObjectId | string,
  toAccountId: mongoose.Types.ObjectId | string,
  deltaAmount: number,
  session: mongoose.ClientSession,
  enforceMatchingCurrency = true
) {
  if (!userId) {
    throw new AppError(401, ERROR_CODES.UNAUTHORIZED, "Unauthorized")
  }

  if (String(fromAccountId) === String(toAccountId)) {
    throw new AppError(
      400,
      ERROR_CODES.BAD_REQUEST,
      "Source and destination accounts must be different"
    )
  }

  const fromAccount = await Account.findOne({
    _id: fromAccountId,
    userId,
  }).session(session)
  const toAccount = await Account.findOne({
    _id: toAccountId,
    userId,
  }).session(session)

  if (!fromAccount || !toAccount) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "Account not found")
  }

  if (enforceMatchingCurrency && fromAccount.currency !== toAccount.currency) {
    throw new AppError(
      400,
      ERROR_CODES.BAD_REQUEST,
      "Source and destination accounts must use the same currency"
    )
  }

  await Account.updateOne(
    { _id: fromAccountId, userId },
    { $inc: { balance: -deltaAmount } },
    { session }
  )
  await Account.updateOne(
    { _id: toAccountId, userId },
    { $inc: { balance: deltaAmount } },
    { session }
  )
}

const createTransaction = asyncHandler(async (req, res) => {
  const data: CreateTransaction = req.body

  let transaction: TransactionDocument | undefined

  const session = await mongoose.startSession()
  try {
    transaction = await session.withTransaction(async () => {
      const isTransfer = data.type === TransactionType.TRANSFER

      if (isTransfer) {
        if (!data.toAccount) {
          throw new AppError(
            400,
            ERROR_CODES.BAD_REQUEST,
            "Destination account is required for transfers"
          )
        }

        await applyTransferBalanceChange(
          req.user?._id,
          data.account,
          data.toAccount,
          data.amount,
          session
        )
      } else {
        const account = await Account.findOneAndUpdate(
          { _id: data.account, userId: req.user?._id },
          {
            $inc: {
              balance:
                data.type === TransactionType.CREDIT
                  ? data.amount
                  : -data.amount,
            },
          },
          { session }
        )
        if (!account) {
          throw new AppError(404, ERROR_CODES.NOT_FOUND, "Account not found")
        }
      }

      const [createdTransaction] = await Transaction.create(
        [
          {
            user: req.user?._id,
            account: data.account,
            ...(isTransfer && data.toAccount
              ? { toAccount: data.toAccount }
              : {}),
            amount: data.amount,
            type: data.type,
            date: new Date(data.date),
            category: data.category,
            description: data.description,
          },
        ],
        { session }
      )

      if (!createdTransaction) {
        throw new AppError(
          500,
          ERROR_CODES.INTERNAL_SERVER_ERROR,
          "Transaction could not be created"
        )
      }

      if (!isTransfer) {
        await updateMetric(createdTransaction, 1, session)
      }
      return createdTransaction
    })
  } finally {
    session.endSession()
  }

  if (!transaction) {
    throw new AppError(
      500,
      ERROR_CODES.INTERNAL_SERVER_ERROR,
      "Transaction could not be created"
    )
  }

  res
    .status(201)
    .json(
      new ApiResponse(
        201,
        transaction.toObject(),
        "Transaction created succesfully"
      )
    )
})

const getTransactions = asyncHandler(async (req, res) => {
  const transactions = await Transaction.find({ user: req.user?._id }).sort({
    date: -1,
  })
  res
    .status(200)
    .json(new ApiResponse(200, transactions, "Transactions fetch succesfull"))
})

const updateTransactions = asyncHandler(async (req, res) => {
  const {
    _id,
    amount,
    date,
    category,
    description,
    account,
    toAccount,
  }: UpdateTransaction = req.body
  const updateFields: {
    amount?: number
    date?: Date
    category?: string
    description?: string
    account?: string
    toAccount?: string
  } = {}

  if (amount !== undefined) {
    updateFields.amount = amount
  }
  if (date !== undefined) {
    updateFields.date = new Date(date)
  }
  if (category !== undefined) {
    updateFields.category = category
  }
  if (description !== undefined) {
    updateFields.description = description
  }
  if (account !== undefined) {
    updateFields.account = account
  }
  if (toAccount !== undefined) {
    updateFields.toAccount = toAccount
  }

  let updatedTransaction: TransactionDocument | null = null
  const session = await mongoose.startSession()
  try {
    await session.withTransaction(async (session) => {
      const previousTransaction = await Transaction.findOne({
        _id: _id,
        user: req.user?._id,
      }).session(session)

      if (!previousTransaction) {
        throw new AppError(404, ERROR_CODES.NOT_FOUND, "Transaction not found")
      }

      const wasTransfer = previousTransaction.type === TransactionType.TRANSFER

      if (!wasTransfer && updateFields.toAccount !== undefined) {
        throw new AppError(
          400,
          ERROR_CODES.BAD_REQUEST,
          "Destination account is only allowed for transfers"
        )
      }

      if (wasTransfer) {
        if (!previousTransaction.toAccount) {
          throw new AppError(
            500,
            ERROR_CODES.INTERNAL_SERVER_ERROR,
            "Transfer transaction missing destination account"
          )
        }
        await applyTransferBalanceChange(
          req.user?._id,
          previousTransaction.account,
          previousTransaction.toAccount,
          -previousTransaction.amount,
          session,
          false
        )
      } else {
        await updateMetric(previousTransaction, -1, session)
        const previousAccount = await Account.findOneAndUpdate(
          { _id: previousTransaction.account, userId: req.user?._id },
          {
            $inc: {
              balance:
                previousTransaction.type === TransactionType.CREDIT
                  ? -previousTransaction.amount
                  : previousTransaction.amount,
            },
          },
          { session }
        )
        if (!previousAccount) {
          throw new AppError(404, ERROR_CODES.NOT_FOUND, "Account not found")
        }
      }

      const nextTransaction = await Transaction.findOneAndUpdate(
        {
          _id: _id,
          user: req.user?._id,
        },
        updateFields,
        { returnDocument: "after", session }
      )
      if (!nextTransaction) {
        throw new AppError(404, ERROR_CODES.NOT_FOUND, "Transaction not found")
      }
      updatedTransaction = nextTransaction

      if (wasTransfer) {
        if (!nextTransaction.toAccount) {
          throw new AppError(
            400,
            ERROR_CODES.BAD_REQUEST,
            "Destination account is required for transfers"
          )
        }
        await applyTransferBalanceChange(
          req.user?._id,
          nextTransaction.account,
          nextTransaction.toAccount,
          nextTransaction.amount,
          session
        )
      } else {
        await updateMetric(updatedTransaction, 1, session)
        const nextAccount = await Account.findOneAndUpdate(
          { _id: updatedTransaction.account, userId: req.user?._id },
          {
            $inc: {
              balance:
                updatedTransaction.type === TransactionType.CREDIT
                  ? updatedTransaction.amount
                  : -updatedTransaction.amount,
            },
          },
          { session }
        )
        if (!nextAccount) {
          throw new AppError(404, ERROR_CODES.NOT_FOUND, "Account not found")
        }
      }
    })
  } finally {
    session.endSession()
  }
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        updatedTransaction,
        "Transaction Updated Succesfully"
      )
    )
})

const deleteTransaction = asyncHandler(async (req, res) => {
  const { _id } = req.body
  if (!_id) {
    throw new AppError(400, ERROR_CODES.BAD_REQUEST, "Transaction id missing")
  }
  const session = await mongoose.startSession()
  let deletedTransaction: TransactionDocument | null = null
  try {
    await session.withTransaction(async () => {
      const removedTransaction = await Transaction.findOneAndDelete({
        _id: _id,
        user: req.user?._id,
      }).session(session)
      if (!removedTransaction) {
        throw new AppError(404, ERROR_CODES.NOT_FOUND, "Transaction not found")
      }
      deletedTransaction = removedTransaction

      if (removedTransaction.type === TransactionType.TRANSFER) {
        if (removedTransaction.toAccount) {
          await applyTransferBalanceChange(
            req.user?._id,
            removedTransaction.account,
            removedTransaction.toAccount,
            -removedTransaction.amount,
            session,
            false
          )
        }
      } else {
        await updateMetric(removedTransaction, -1, session)
        const account = await Account.findOneAndUpdate(
          { _id: removedTransaction.account, userId: req.user?._id },
          {
            $inc: {
              balance:
                removedTransaction.type === TransactionType.CREDIT
                  ? -removedTransaction.amount
                  : removedTransaction.amount,
            },
          },
          { session }
        )
        if (!account) {
          throw new AppError(404, ERROR_CODES.NOT_FOUND, "Account not found")
        }
      }
    })
  } finally {
    session.endSession()
  }

  res
    .status(200)
    .json(new ApiResponse(200, deletedTransaction, "Transaction deleted"))
})

export {
  createTransaction,
  getTransactions,
  updateTransactions,
  deleteTransaction,
}
