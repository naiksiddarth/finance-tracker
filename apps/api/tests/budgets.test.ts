import request from "supertest"
import { describe, expect, it } from "vitest"
import { Types } from "mongoose"

import { Budget } from "@finance-tracker/db/budget"
import { Category } from "@finance-tracker/db/category"
import { app } from "../src/server.ts"
import {
  createTransaction,
  getOrCreateTestAssets,
  registerUser,
} from "./helpers.ts"

describe("budget API", () => {
  it("returns default 50/30/20 allocation and aggregates needs, wants, and savings from transactions", async () => {
    const user = await registerUser(request(app))
    const userId = new Types.ObjectId(
      user.response.body.data.userWithoutPassword._id as string
    )
    const assets = await getOrCreateTestAssets(userId)

    const rentCat = await Category.create({
      userId,
      name: "House Rent",
      type: "expense",
    })
    const diningCat = await Category.create({
      userId,
      name: "Dining Out",
      type: "expense",
    })
    const sipCat = await Category.create({
      userId,
      name: "Mutual Fund SIP",
      type: "expense",
    })

    // Income: 100,000; Need: 30,000; Want: 12,000; Explicit Saving: 10,000 -> Surplus: 48,000 -> Total Saved: 58,000
    await createTransaction(request(app), user.accessToken, {
      amount: 100000,
      type: "credit",
      date: "2026-10-01T10:00:00.000Z",
      account: assets.account,
      category: assets.incomeCategory,
    })
    await createTransaction(request(app), user.accessToken, {
      amount: 30000,
      type: "debit",
      date: "2026-10-03T10:00:00.000Z",
      account: assets.account,
      category: rentCat._id.toString(),
    })
    await createTransaction(request(app), user.accessToken, {
      amount: 12000,
      type: "debit",
      date: "2026-10-05T10:00:00.000Z",
      account: assets.account,
      category: diningCat._id.toString(),
    })
    await createTransaction(request(app), user.accessToken, {
      amount: 10000,
      type: "debit",
      date: "2026-10-07T10:00:00.000Z",
      account: assets.account,
      category: sipCat._id.toString(),
    })

    const response = await request(app)
      .get("/api/budget?month=2026-10")
      .set("Authorization", `Bearer ${user.accessToken}`)

    expect(response.status).toBe(200)
    expect(response.body.data).toMatchObject({
      month: "2026-10",
      mode: "percentage",
      actualIncome: 100000,
      effectiveIncome: 100000,
      allocations: { need: 50, want: 30, saving: 20 },
      buckets: {
        need: { target: 50000, actual: 30000, pctUsed: 60, status: "on_track" },
        want: { target: 30000, actual: 12000, pctUsed: 40, status: "on_track" },
        saving: {
          target: 20000,
          actual: 58000,
          explicitSaved: 10000,
          unspentSurplus: 48000,
          status: "on_track",
        },
      },
    })
  })

  it("persists custom fixed budgets, per-category limits, and bucket overrides", async () => {
    const user = await registerUser(request(app))
    const userId = new Types.ObjectId(
      user.response.body.data.userWithoutPassword._id as string
    )
    const assets = await getOrCreateTestAssets(userId)

    const coffeeCat = await Category.create({
      userId,
      name: "Coffee & Cafes",
      type: "expense",
    })

    await createTransaction(request(app), user.accessToken, {
      amount: 3500,
      type: "debit",
      date: "2026-10-12T10:00:00.000Z",
      account: assets.account,
      category: coffeeCat._id.toString(),
    })

    const saved = await request(app)
      .put("/api/budget?month=2026-10")
      .set("Authorization", `Bearer ${user.accessToken}`)
      .send({
        mode: "fixed",
        allocations: { need: 25000, want: 10000, saving: 15000 },
        alertThresholdPct: 80,
        categoryRules: [
          {
            categoryId: coffeeCat._id.toString(),
            bucket: "want",
            limit: 3000,
          },
        ],
      })

    expect(saved.status).toBe(200)
    const coffeeRow = saved.body.data.categories.find(
      (c: { categoryId: string }) => c.categoryId === coffeeCat._id.toString()
    )
    expect(coffeeRow).toMatchObject({
      bucket: "want",
      spent: 3500,
      limit: 3000,
      pctUsed: 117,
      status: "exceeded",
    })

    // Reassign bucket and clear limit via PATCH /api/budget/category
    const patched = await request(app)
      .patch("/api/budget/category?month=2026-10")
      .set("Authorization", `Bearer ${user.accessToken}`)
      .send({
        categoryId: coffeeCat._id.toString(),
        bucket: "need",
        limit: null,
      })

    expect(patched.status).toBe(200)
    const updatedRow = patched.body.data.categories.find(
      (c: { categoryId: string }) => c.categoryId === coffeeCat._id.toString()
    )
    expect(updatedRow).toMatchObject({
      bucket: "need",
      limit: null,
      status: "on_track",
    })
    expect(patched.body.data.buckets.need.actual).toBe(3500)
    expect(patched.body.data.buckets.want.actual).toBe(0)
  })

  it("rejects percentage budgets not summing to 100 and cross-user category access", async () => {
    const owner = await registerUser(request(app))
    const other = await registerUser(request(app), {
      username: "other-budget-user",
      email: "other-budget@example.com",
    })

    const ownerCat = await Category.create({
      userId: new Types.ObjectId(
        owner.response.body.data.userWithoutPassword._id as string
      ),
      name: "Owner Only Category",
      type: "expense",
    })

    const invalidPct = await request(app)
      .put("/api/budget")
      .set("Authorization", `Bearer ${owner.accessToken}`)
      .send({
        mode: "percentage",
        allocations: { need: 60, want: 30, saving: 20 },
      })

    expect(invalidPct.status).toBe(400)
    expect(invalidPct.body.code).toBe("VALIDATION_ERROR")

    const crossUserPatch = await request(app)
      .patch("/api/budget/category")
      .set("Authorization", `Bearer ${other.accessToken}`)
      .send({
        categoryId: ownerCat._id.toString(),
        bucket: "want",
        limit: 5000,
      })

    expect(crossUserPatch.status).toBe(404)
    expect(await Budget.countDocuments()).toBe(0)
  })
})
