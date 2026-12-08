import mongoose from "mongoose"

import {
  TransactionType,
  TransactionTypeValues,
} from "@finance-tracker/shared/constants/transactions"
import type { TransactionType as TransactionTypeValue } from "@finance-tracker/shared/constants/transactions"
import { Metric } from "./metrics.ts"

export interface ITransaction {
  user: mongoose.Types.ObjectId
  account: mongoose.Types.ObjectId
  toAccount?: mongoose.Types.ObjectId
  amount: number
  category: mongoose.Types.ObjectId
  type: TransactionTypeValue
  date: Date
  description: string
}

const TransactionSchema = new mongoose.Schema<ITransaction>(
  {
    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    toAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    type: {
      type: String,
      enum: TransactionTypeValues,
      required: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    description: {
      type: String,
    },
    date: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

TransactionSchema.index({ user: 1, date: -1 })
TransactionSchema.index({ user: 1, toAccount: 1, date: -1 })

const transactionsBeforeUpdate = new WeakMap<object, ITransaction>()

export async function updateMetric(
  transaction: ITransaction,
  multiplier = 1,
  session: mongoose.ClientSession | null = null
): Promise<void> {
  if (transaction.type === TransactionType.TRANSFER) {
    return
  }
  const month = new Date(
    Date.UTC(
      transaction.date.getUTCFullYear(),
      transaction.date.getUTCMonth(),
      1
    )
  )
  const week = Math.floor((transaction.date.getUTCDate() - 1) / 7) + 1
  const income =
    transaction.type === "credit" ? transaction.amount * multiplier : 0
  const expense =
    transaction.type === "debit" ? transaction.amount * multiplier : 0

  await Metric.findOneAndUpdate(
    { user: transaction.user, month },
    [
      {
        $set: {
          user: transaction.user,
          month,
          income: { $add: [{ $ifNull: ["$income", 0] }, income] },
          expense: { $add: [{ $ifNull: ["$expense", 0] }, expense] },
          weeklySummary: {
            $let: {
              vars: {
                summaries: { $ifNull: ["$weeklySummary", []] },
              },
              in: {
                $cond: [
                  { $in: [week, "$$summaries.week"] },
                  {
                    $map: {
                      input: "$$summaries",
                      as: "summary",
                      in: {
                        $cond: [
                          { $eq: ["$$summary.week", week] },
                          {
                            week,
                            income: { $add: ["$$summary.income", income] },
                            expense: { $add: ["$$summary.expense", expense] },
                            netCashFlow: {
                              $add: ["$$summary.netCashFlow", income - expense],
                            },
                            categories: {
                              $let: {
                                vars: {
                                  categories: {
                                    $ifNull: ["$$summary.categories", []],
                                  },
                                },
                                in: {
                                  $cond: [
                                    {
                                      $in: [
                                        transaction.category,
                                        "$$categories.categoryId",
                                      ],
                                    },
                                    {
                                      $filter: {
                                        input: {
                                          $map: {
                                            input: "$$categories",
                                            as: "category",
                                            in: {
                                              $cond: [
                                                {
                                                  $eq: [
                                                    "$$category.categoryId",
                                                    transaction.category,
                                                  ],
                                                },
                                                {
                                                  categoryId:
                                                    "$$category.categoryId",
                                                  amount: {
                                                    $add: [
                                                      "$$category.amount",
                                                      expense,
                                                    ],
                                                  },
                                                },
                                                "$$category",
                                              ],
                                            },
                                          },
                                        },
                                        as: "category",
                                        cond: { $gt: ["$$category.amount", 0] },
                                      },
                                    },
                                    multiplier > 0 && expense > 0
                                      ? {
                                          $concatArrays: [
                                            "$$categories",
                                            [
                                              {
                                                categoryId:
                                                  transaction.category,
                                                amount: expense,
                                              },
                                            ],
                                          ],
                                        }
                                      : "$$categories",
                                  ],
                                },
                              },
                            },
                          },
                          "$$summary",
                        ],
                      },
                    },
                  },
                  multiplier > 0
                    ? {
                        $concatArrays: [
                          "$$summaries",
                          [
                            {
                              week,
                              income,
                              expense,
                              netCashFlow: income - expense,
                              categories:
                                expense > 0
                                  ? [
                                      {
                                        categoryId: transaction.category,
                                        amount: expense,
                                      },
                                    ]
                                  : [],
                            },
                          ],
                        ],
                      }
                    : "$$summaries",
                ],
              },
            },
          },
        },
      },
      {
        $set: {
          netCashFlow: { $subtract: ["$income", "$expense"] },
        },
      },
    ],
    {
      upsert: multiplier > 0,
      returnDocument: "after",
      updatePipeline: true,
      session,
    }
  )
}

export async function calculateMetricForMonth(
  userId: mongoose.Types.ObjectId,
  month: Date
) {
  const nextMonth = new Date(
    Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1)
  )
  const [weeklyResults, categoryResults] = await Promise.all([
    Transaction.aggregate<{
      _id: number
      income: number
      expense: number
      netCashFlow: number
    }>([
      {
        $match: {
          user: userId,
          date: { $gte: month, $lt: nextMonth },
        },
      },
      {
        $addFields: {
          week: {
            $add: [
              {
                $floor: {
                  $divide: [{ $subtract: ["$date", month] }, 86_400_000 * 7],
                },
              },
              1,
            ],
          },
        },
      },
      {
        $group: {
          _id: "$week",
          income: {
            $sum: {
              $cond: [{ $eq: ["$type", "credit"] }, "$amount", 0],
            },
          },
          expense: {
            $sum: {
              $cond: [{ $eq: ["$type", "debit"] }, "$amount", 0],
            },
          },
          netCashFlow: {
            $sum: {
              $cond: [
                { $eq: ["$type", "credit"] },
                "$amount",
                { $multiply: ["$amount", -1] },
              ],
            },
          },
        },
      },
    ]),
    Transaction.aggregate<{
      _id: number
      categories: {
        categoryId: mongoose.Types.ObjectId
        amount: number
      }[]
    }>([
      {
        $match: {
          user: userId,
          type: "debit",
          date: { $gte: month, $lt: nextMonth },
        },
      },
      {
        $addFields: {
          week: {
            $add: [
              {
                $floor: {
                  $divide: [{ $subtract: ["$date", month] }, 86_400_000 * 7],
                },
              },
              1,
            ],
          },
        },
      },
      {
        $group: {
          _id: {
            week: "$week",
            categoryId: "$category",
          },
          amount: { $sum: "$amount" },
        },
      },
      {
        $group: {
          _id: "$_id.week",
          categories: {
            $push: {
              categoryId: "$_id.categoryId",
              amount: "$amount",
            },
          },
        },
      },
    ]),
  ])

  const categoriesByWeek = new Map(
    categoryResults.map((result) => [result._id, result.categories])
  )

  const weeklySummary = weeklyResults.map(
    ({ _id: week, income, expense, netCashFlow }) => ({
      week,
      income,
      expense,
      netCashFlow,
      categories: categoriesByWeek.get(week) ?? [],
    })
  )
  const totals = weeklySummary.reduce(
    (result, summary) => ({
      income: result.income + summary.income,
      expense: result.expense + summary.expense,
      netCashFlow: result.netCashFlow + summary.netCashFlow,
    }),
    { income: 0, expense: 0, netCashFlow: 0 }
  )

  return Metric.findOneAndUpdate(
    { user: userId, month },
    {
      $set: {
        user: userId,
        month,
        ...totals,
        weeklySummary,
      },
    },
    {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true,
    }
  )
}

export const Transaction = mongoose.model("Transaction", TransactionSchema)
