import mongoose from "mongoose"

import {
  AccountType,
  AccountTypeValues,
} from "@finance-tracker/shared/constants/account"
import {
  Currency,
  CurrencyValues,
} from "@finance-tracker/shared/constants/transactions"

export interface IAccount {
  userId: mongoose.Types.ObjectId
  name: string
  balance: number
  initialBalance: number
  type: AccountType
  currency: Currency
  isArchived: boolean
  creditCardDetails?: {
    creditLimit: number
    billingCycleDay: number
    paymentDueDay: number
    issuer: string
  }
  createdAt: Date
  updatedAt: Date
}

const AccountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: AccountTypeValues,
      default: "cash",
    },
    initialBalance: {
      type: Number,
      default: 0,
    },
    balance: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      enum: CurrencyValues,
      default: Currency.INR,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    // Credit card specific properties
    creditCardDetails: {
      creditLimit: Number,
      billingCycleDay: Number,
      paymentDueDay: Number,
      issuer: String,
    },
  },
  { timestamps: true }
)

export const Account = mongoose.model<IAccount>("Account", AccountSchema)
