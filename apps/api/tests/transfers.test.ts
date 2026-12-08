import request from "supertest"
import { describe, expect, it } from "vitest"
import { Account } from "@finance-tracker/db/account"
import { Category } from "@finance-tracker/db/category"
import { Metric } from "@finance-tracker/db/metrics"
import { AccountType } from "@finance-tracker/shared/constants/account"
import {
  CategoryType,
  DefaultTransferCategoryNames,
} from "@finance-tracker/shared/constants/category"
import { TransactionType } from "@finance-tracker/shared/constants/transactions"
import { ensureDefaultCategories } from "@finance-tracker/shared/cache/category"
import { app } from "../src/server.ts"
import { getOrCreateTestAssets, registerUser } from "./helpers.ts"

describe("account transfer & repayment API", () => {
  it("seeds default transfer and repayment categories idempotently", async () => {
    const user = await registerUser(request(app))
    await ensureDefaultCategories()
    await ensureDefaultCategories()

    const catRes = await request(app)
      .get("/api/category")
      .set("Authorization", `Bearer ${user.accessToken}`)

    expect(catRes.status).toBe(200)
    const defaults = catRes.body.data.defaultCategories as Array<{
      name: string
      type: string
    }>
    const transferDefaults = defaults.filter(
      (c) => c.type === CategoryType.TRANSFER
    )
    expect(transferDefaults.map((c) => c.name)).toEqual(
      expect.arrayContaining([
        DefaultTransferCategoryNames.TRANSFER,
        DefaultTransferCategoryNames.REPAYMENT,
      ])
    )
    expect(
      await Category.countDocuments({
        isDefault: true,
        type: CategoryType.TRANSFER,
      })
    ).toBe(2)
  })

  it("transfers funds between two accounts without inflating metrics or budgets", async () => {
    const user = await registerUser(request(app))
    const userId = user.response.body.data.userWithoutPassword._id
    await ensureDefaultCategories()

    const [savings, cash, transferCategory] = await Promise.all([
      Account.create({
        userId,
        name: "Savings",
        type: AccountType.BANK,
        initialBalance: 50000,
        balance: 50000,
        currency: "INR",
      }),
      Account.create({
        userId,
        name: "Wallet Cash",
        type: AccountType.CASH,
        initialBalance: 2000,
        balance: 2000,
        currency: "INR",
      }),
      Category.findOne({
        name: DefaultTransferCategoryNames.TRANSFER,
        isDefault: true,
      }),
    ])

    const res = await request(app)
      .post("/api/transaction")
      .set("Authorization", `Bearer ${user.accessToken}`)
      .send({
        type: TransactionType.TRANSFER,
        amount: 15000,
        account: String(savings._id),
        toAccount: String(cash._id),
        category: String(transferCategory!._id),
        date: "2026-04-10T10:00:00.000Z",
        description: "ATM withdrawal",
      })

    expect(res.status).toBe(201)
    expect(res.body.data.type).toBe(TransactionType.TRANSFER)
    expect(String(res.body.data.toAccount)).toBe(String(cash._id))

    const [updatedSavings, updatedCash] = await Promise.all([
      Account.findById(savings._id),
      Account.findById(cash._id),
    ])
    expect(updatedSavings?.balance).toBe(35000)
    expect(updatedCash?.balance).toBe(17000)
    expect(await Metric.countDocuments({ user: userId })).toBe(0)

    const [metricRes, budgetRes] = await Promise.all([
      request(app)
        .get("/api/metrics?startDate=2026-04-01&endDate=2026-04-30")
        .set("Authorization", `Bearer ${user.accessToken}`),
      request(app)
        .get("/api/budget?month=2026-04")
        .set("Authorization", `Bearer ${user.accessToken}`),
    ])
    expect(metricRes.body.data.income).toBe(0)
    expect(metricRes.body.data.expense).toBe(0)
    expect(budgetRes.body.data.actualExpense).toBe(0)
  })

  it("handles credit card repayment without double-counting expenses and supports update/delete", async () => {
    const user = await registerUser(request(app))
    const userId = user.response.body.data.userWithoutPassword._id
    const assets = await getOrCreateTestAssets(userId)
    await ensureDefaultCategories()

    const [savings, creditCard, repaymentCategory] = await Promise.all([
      Account.create({
        userId,
        name: "Savings",
        type: AccountType.BANK,
        initialBalance: 40000,
        balance: 40000,
        currency: "INR",
      }),
      Account.create({
        userId,
        name: "Visa Card",
        type: AccountType.CREDIT_CARD,
        initialBalance: 0,
        balance: 0,
        currency: "INR",
      }),
      Category.findOne({
        name: DefaultTransferCategoryNames.REPAYMENT,
        isDefault: true,
      }),
    ])

    // 1. Spend 4,000 on the credit card
    const spendRes = await request(app)
      .post("/api/transaction")
      .set("Authorization", `Bearer ${user.accessToken}`)
      .send({
        type: TransactionType.DEBIT,
        amount: 4000,
        account: String(creditCard._id),
        category: assets.expenseCategory,
        date: "2026-05-05T10:00:00.000Z",
        description: "Groceries on card",
      })
    expect(spendRes.status).toBe(201)

    // 2. Repay 4,000 from Savings -> Credit Card
    const repayRes = await request(app)
      .post("/api/transaction")
      .set("Authorization", `Bearer ${user.accessToken}`)
      .send({
        type: TransactionType.TRANSFER,
        amount: 4000,
        account: String(savings._id),
        toAccount: String(creditCard._id),
        category: String(repaymentCategory!._id),
        date: "2026-05-15T10:00:00.000Z",
        description: "Card bill settlement",
      })
    expect(repayRes.status).toBe(201)

    let [updatedSavings, updatedCard] = await Promise.all([
      Account.findById(savings._id),
      Account.findById(creditCard._id),
    ])
    expect(updatedSavings?.balance).toBe(36000)
    expect(updatedCard?.balance).toBe(0)

    const metricsRes = await request(app)
      .get("/api/metrics?startDate=2026-05-01&endDate=2026-05-31")
      .set("Authorization", `Bearer ${user.accessToken}`)
    expect(metricsRes.body.data.expense).toBe(4000)
    expect(metricsRes.body.data.income).toBe(0)

    // 3. Edit repayment amount from 4,000 -> 2,500
    const editRes = await request(app)
      .put("/api/transaction")
      .set("Authorization", `Bearer ${user.accessToken}`)
      .send({
        _id: repayRes.body.data._id,
        amount: 2500,
      })
    expect(editRes.status).toBe(200)
    ;[updatedSavings, updatedCard] = await Promise.all([
      Account.findById(savings._id),
      Account.findById(creditCard._id),
    ])
    expect(updatedSavings?.balance).toBe(37500)
    expect(updatedCard?.balance).toBe(-1500)

    // 4. Delete repayment transfer
    const deleteRes = await request(app)
      .delete("/api/transaction")
      .set("Authorization", `Bearer ${user.accessToken}`)
      .send({ _id: repayRes.body.data._id })
    expect(deleteRes.status).toBe(200)
    ;[updatedSavings, updatedCard] = await Promise.all([
      Account.findById(savings._id),
      Account.findById(creditCard._id),
    ])
    expect(updatedSavings?.balance).toBe(40000)
    expect(updatedCard?.balance).toBe(-4000)
  })

  it("rejects invalid transfers (same account, missing destination, currency mismatch, cross-user)", async () => {
    const alice = await registerUser(request(app))
    const bob = await registerUser(request(app), {
      username: "bob-transfer",
      email: "bob-transfer@example.com",
    })
    const aliceId = alice.response.body.data.userWithoutPassword._id
    const bobId = bob.response.body.data.userWithoutPassword._id
    await ensureDefaultCategories()

    const [inrAcc, usdAcc, bobAcc, transferCat] = await Promise.all([
      Account.create({
        userId: aliceId,
        name: "Alice INR",
        type: AccountType.BANK,
        balance: 10000,
        currency: "INR",
      }),
      Account.create({
        userId: aliceId,
        name: "Alice USD",
        type: AccountType.BANK,
        balance: 500,
        currency: "USD",
      }),
      Account.create({
        userId: bobId,
        name: "Bob INR",
        type: AccountType.BANK,
        balance: 10000,
        currency: "INR",
      }),
      Category.findOne({
        name: DefaultTransferCategoryNames.TRANSFER,
        isDefault: true,
      }),
    ])

    const sameAccount = await request(app)
      .post("/api/transaction")
      .set("Authorization", `Bearer ${alice.accessToken}`)
      .send({
        type: TransactionType.TRANSFER,
        amount: 100,
        account: String(inrAcc._id),
        toAccount: String(inrAcc._id),
        category: String(transferCat!._id),
        date: "2026-05-05T10:00:00.000Z",
      })
    expect(sameAccount.status).toBe(400)

    const missingTo = await request(app)
      .post("/api/transaction")
      .set("Authorization", `Bearer ${alice.accessToken}`)
      .send({
        type: TransactionType.TRANSFER,
        amount: 100,
        account: String(inrAcc._id),
        category: String(transferCat!._id),
        date: "2026-05-05T10:00:00.000Z",
      })
    expect(missingTo.status).toBe(400)

    const currencyMismatch = await request(app)
      .post("/api/transaction")
      .set("Authorization", `Bearer ${alice.accessToken}`)
      .send({
        type: TransactionType.TRANSFER,
        amount: 100,
        account: String(inrAcc._id),
        toAccount: String(usdAcc._id),
        category: String(transferCat!._id),
        date: "2026-05-05T10:00:00.000Z",
      })
    expect(currencyMismatch.status).toBe(400)

    const crossUser = await request(app)
      .post("/api/transaction")
      .set("Authorization", `Bearer ${alice.accessToken}`)
      .send({
        type: TransactionType.TRANSFER,
        amount: 100,
        account: String(inrAcc._id),
        toAccount: String(bobAcc._id),
        category: String(transferCat!._id),
        date: "2026-05-05T10:00:00.000Z",
      })
    expect(crossUser.status).toBe(404)
  })
})
