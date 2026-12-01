import type { Response, Test } from "supertest"
import { User } from "@finance-tracker/db/user"
import { Account } from "@finance-tracker/db/account"
import { Category } from "@finance-tracker/db/category"
import { Types } from "mongoose"

interface ApiClient {
  post(url: string): Test
  get(url: string): Test
}

export function refreshCookie(response: Response) {
  const setCookie = response.headers["set-cookie"]
  const cookies = Array.isArray(setCookie)
    ? setCookie
    : setCookie
      ? [setCookie]
      : []
  const cookie = cookies.find((value) => value.startsWith("refreshToken="))

  if (!cookie) {
    throw new Error("Expected refreshToken cookie")
  }

  return cookie.split(";")[0]
}

export async function registerUser(
  request: ApiClient,
  overrides: Partial<{
    username: string
    email: string
    password: string
    confirmPassword: string
  }> = {}
) {
  const credentials = {
    username: "alice-user",
    email: "alice@example.com",
    password: "correct-horse-battery",
    confirmPassword: "correct-horse-battery",
    ...overrides,
  }
  const response = await request.post("/api/auth/register").send(credentials)

  return {
    credentials,
    response,
    accessToken: response.body.data?.accessToken as string,
    cookie: refreshCookie(response),
  }
}

/**
 * Creates account and category for a user if they don't exist.
 * Returns the IDs as strings for use in transaction tests.
 */
export async function getOrCreateTestAssets(userId: Types.ObjectId) {
  // Get or create a default account for the user
  let account = await Account.findOne({ userId }).lean()
  if (!account) {
    account = await Account.create({
      userId,
      name: "Cash",
      type: "cash",
      balance: 0,
    }).then((a) => a.toObject())
  }

  // Get or create default income and expense categories
  let incomeCategory = await Category.findOne({
    userId,
    type: "income",
  }).lean()
  if (!incomeCategory) {
    incomeCategory = await Category.create({
      userId,
      name: "Income",
      type: "income",
    }).then((c) => c.toObject())
  }

  let expenseCategory = await Category.findOne({
    userId,
    type: "expense",
  }).lean()
  if (!expenseCategory) {
    expenseCategory = await Category.create({
      userId,
      name: "Expenses",
      type: "expense",
    }).then((c) => c.toObject())
  }

  return {
    account: account?._id.toString(),
    incomeCategory: incomeCategory?._id.toString(),
    expenseCategory: expenseCategory?._id.toString(),
  }
}

/**
 * Creates a test transaction with the provided account and category.
 */
export async function createTransaction(
  request: ApiClient,
  accessToken: string,
  overrides: Partial<{
    amount: number
    type: "credit" | "debit"
    date: string
    account: string
    category: string
  }> = {}
) {
  const transaction = {
    amount: overrides.amount || 100,
    type: overrides.type || "credit",
    date: overrides.date || "2026-10-15T12:00:00.000Z",
    account: overrides.account,
    category: overrides.category,
    ...overrides,
  }

  return request
    .post("/api/transaction")
    .set("Authorization", `Bearer ${accessToken}`)
    .send(transaction)
}