import request from "supertest"
import { describe, expect, it } from "vitest"

import { Account } from "@finance-tracker/db/account"
import { app } from "../src/server.ts"
import { registerUser } from "./helpers.ts"

describe("account API", () => {
  it("updates an owned account without changing its owner", async () => {
    const user = await registerUser(request(app))
    const created = await request(app)
      .post("/api/account")
      .set("Authorization", `Bearer ${user.accessToken}`)
      .send({ name: "Cash", type: "cash", currency: "INR" })
    const accountId = created.body.data.account._id as string
    const ownerId = user.response.body.data.userWithoutPassword._id as string

    expect(created.status).toBe(200)
    expect(created.body.statusCode).toBe(201)

    await Account.findByIdAndUpdate(accountId, {
      initialBalance: 100,
      balance: 230,
    })

    const response = await request(app)
      .put("/api/account")
      .set("Authorization", `Bearer ${user.accessToken}`)
      .send({ accountId, name: "Daily spending" })

    expect(response.status).toBe(200)
    expect(response.body.data.account).toMatchObject({
      _id: accountId,
      name: "Daily spending",
      userId: ownerId,
    })
    const persistedAccount = await Account.findById(accountId).lean()
    expect(persistedAccount?.name).toBe("Daily spending")
    expect(persistedAccount?.initialBalance).toBe(100)
    expect(persistedAccount?.balance).toBe(230)
    expect(persistedAccount?.userId.toString()).toBe(ownerId)
  })
  it("adjusts the current balance by the initial balance change", async () => {
    const user = await registerUser(request(app))
    const created = await request(app)
      .post("/api/account")
      .set("Authorization", `Bearer ${user.accessToken}`)
      .send({ name: "Cash", type: "cash", currency: "INR" })
    const accountId = created.body.data.account._id as string

    expect(created.status).toBe(200)
    expect(created.body.statusCode).toBe(201)

    await Account.findByIdAndUpdate(accountId, {
      initialBalance: 100,
      balance: 230,
    })

    const response = await request(app)
      .put("/api/account")
      .set("Authorization", `Bearer ${user.accessToken}`)
      .send({ accountId, initialBalance: 150 })

    expect(response.status).toBe(200)
    expect(response.body.data.account).toMatchObject({
      _id: accountId,
      initialBalance: 150,
      balance: 280,
    })
    const persistedAccount = await Account.findById(accountId).lean()
    expect(persistedAccount?.initialBalance).toBe(150)
    expect(persistedAccount?.balance).toBe(280)
  })
  it("rejects attempts to change the account owner", async () => {
    const owner = await registerUser(request(app))
    const otherUser = await registerUser(request(app), {
      username: "other-user",
      email: "other@example.com",
    })
    const created = await request(app)
      .post("/api/account")
      .set("Authorization", `Bearer ${owner.accessToken}`)
      .send({ name: "Cash", type: "cash", currency: "INR" })
    const accountId = created.body.data.account._id as string
    const ownerId = owner.response.body.data.userWithoutPassword._id as string
    const otherUserId = otherUser.response.body.data.userWithoutPassword
      ._id as string

    const response = await request(app)
      .put("/api/account")
      .set("Authorization", `Bearer ${owner.accessToken}`)
      .send({ accountId, name: "Hijacked", userId: otherUserId })

    expect(response.status).toBe(400)
    expect(response.body).toMatchObject({
      code: "VALIDATION_ERROR",
    })
    const persistedAccount = await Account.findById(accountId).lean()
    expect(persistedAccount?.name).toBe("Cash")
    expect(persistedAccount?.userId.toString()).toBe(ownerId)
  })

  it("rejects invalid IDs, empty updates, and malformed fields", async () => {
    const user = await registerUser(request(app))
    const authorization = `Bearer ${user.accessToken}`
    const invalidId = await request(app)
      .put("/api/account")
      .set("Authorization", authorization)
      .send({ accountId: "not-an-object-id", name: "Updated" })
    const emptyUpdate = await request(app)
      .put("/api/account")
      .set("Authorization", authorization)
      .send({ accountId: "507f1f77bcf86cd799439011" })
    const invalidField = await request(app)
      .put("/api/account")
      .set("Authorization", authorization)
      .send({
        accountId: "507f1f77bcf86cd799439011",
        currency: "INVALID",
      })

    for (const response of [invalidId, emptyUpdate, invalidField]) {
      expect(response.status).toBe(400)
      expect(response.body.code).toBe("VALIDATION_ERROR")
    }
    expect(await Account.countDocuments()).toBe(0)
  })

  it("does not allow a user to update another user's account", async () => {
    const owner = await registerUser(request(app))
    const otherUser = await registerUser(request(app), {
      username: "other-user",
      email: "other@example.com",
    })
    const created = await request(app)
      .post("/api/account")
      .set("Authorization", `Bearer ${owner.accessToken}`)
      .send({ name: "Cash", type: "cash", currency: "INR" })
    const accountId = created.body.data.account._id as string

    const response = await request(app)
      .put("/api/account")
      .set("Authorization", `Bearer ${otherUser.accessToken}`)
      .send({ accountId, name: "Not theirs" })

    expect(response.status).toBe(404)
    const persistedAccount = await Account.findById(accountId).lean()
    expect(persistedAccount?.name).toBe("Cash")
    expect(persistedAccount?.userId.toString()).toBe(
      owner.response.body.data.userWithoutPassword._id
    )
  })

  it("requires authentication to update an account", async () => {
    const response = await request(app)
      .put("/api/account")
      .send({ accountId: "507f1f77bcf86cd799439011", name: "Updated" })

    expect(response.status).toBe(401)
  })
})
