import request from "supertest"
import { describe, expect, it } from "vitest"

import { User } from "@finance-tracker/db/user"
import { Gender } from "@finance-tracker/shared/constants/gender"
import { app } from "../src/server.ts"
import { registerUser } from "./helpers.ts"

describe("user profile API", () => {
  it("updates profile fields and omits credentials from the response", async () => {
    const registered = await registerUser(request(app))
    const response = await request(app)
      .put("/api/user")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({
        name: "Alice Example",
        age: 30,
        gender: Gender.FEMALE,
        countryCode: "+1",
        phoneNumber: "5551234567",
        profilePicture: "alice.png",
      })

    expect(response.status).toBe(200)
    expect(response.body).toMatchObject({
      statusCode: 200,
      success: true,
      data: {
        name: "Alice Example",
        age: 30,
        gender: Gender.FEMALE,
        countryCode: "+1",
        phoneNumber: "5551234567",
        profilePicture: "alice.png",
      },
    })
    expect(response.body.data).not.toHaveProperty("password")

    const user = await User.findById(
      registered.response.body.data.userWithoutPassword._id
    ).lean()
    expect(user).toMatchObject({
      name: "Alice Example",
      age: 30,
      gender: Gender.FEMALE,
      countryCode: "+1",
      phoneNumber: "5551234567",
      profilePicture: "alice.png",
    })
  })

  it("rejects invalid gender and protected or unsupported fields", async () => {
    const registered = await registerUser(request(app))
    const authorization = `Bearer ${registered.accessToken}`
    const invalidGender = await request(app)
      .put("/api/user")
      .set("Authorization", authorization)
      .send({ gender: "unknown" })
    const invalidAge = await request(app)
      .put("/api/user")
      .set("Authorization", authorization)
      .send({ age: -1 })
    const protectedFields = await request(app)
      .put("/api/user")
      .set("Authorization", authorization)
      .send({ username: "changed-user", email: "changed@example.com" })

    for (const response of [invalidGender, invalidAge, protectedFields]) {
      expect(response.status).toBe(400)
      expect(response.body.code).toBe("VALIDATION_ERROR")
    }

    const user = await User.findById(
      registered.response.body.data.userWithoutPassword._id
    ).lean()
    expect(user?.username).toBe(registered.credentials.username)
    expect(user?.email).toBe(registered.credentials.email)
    expect(user?.gender).toBeUndefined()
  })

  it("rejects empty profile updates and requires authentication", async () => {
    const registered = await registerUser(request(app))
    const empty = await request(app)
      .put("/api/user")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({})
    const unauthenticated = await request(app)
      .put("/api/user")
      .send({ name: "Alice Example" })

    expect(empty.status).toBe(400)
    expect(empty.body.code).toBe("VALIDATION_ERROR")
    expect(unauthenticated.status).toBe(401)
  })
})
