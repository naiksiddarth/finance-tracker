import mongoose from "mongoose"
import {
  BudgetBucket,
  BudgetBucketValues,
  BudgetMode,
  BudgetModeValues,
} from "@finance-tracker/shared/constants/budget"

export interface IBudgetCategoryRule {
  categoryId: mongoose.Types.ObjectId
  bucket: BudgetBucket
  limit?: number
}

export interface IBudgetAllocations {
  need: number
  want: number
  saving: number
}

export interface IBudget {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  mode: BudgetMode
  monthlyIncomeTarget?: number | null
  allocations: IBudgetAllocations
  alertThresholdPct: number
  categoryRules: IBudgetCategoryRule[]
  createdAt: Date
  updatedAt: Date
}

const BudgetCategoryRuleSchema = new mongoose.Schema<IBudgetCategoryRule>(
  {
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    bucket: {
      type: String,
      enum: BudgetBucketValues,
      required: true,
    },
    limit: {
      type: Number,
      min: 0,
    },
  },
  { _id: false }
)

const BudgetSchema = new mongoose.Schema<IBudget>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    mode: {
      type: String,
      enum: BudgetModeValues,
      default: BudgetMode.PERCENTAGE,
    },
    monthlyIncomeTarget: {
      type: Number,
      min: 0,
      default: null,
    },
    allocations: {
      need: {
        type: Number,
        min: 0,
        default: 50,
      },
      want: {
        type: Number,
        min: 0,
        default: 30,
      },
      saving: {
        type: Number,
        min: 0,
        default: 20,
      },
    },
    alertThresholdPct: {
      type: Number,
      min: 1,
      max: 100,
      default: 80,
    },
    categoryRules: {
      type: [BudgetCategoryRuleSchema],
      default: [],
    },
  },
  { timestamps: true }
)

export const Budget =
  mongoose.models.Budget ?? mongoose.model<IBudget>("Budget", BudgetSchema)
