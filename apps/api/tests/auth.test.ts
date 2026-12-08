import request from "supertest"
import { describe, expect, it } from "vitest"
import jwt from "jsonwebtoken"
import crypto from "crypto"

import { app } from "../src/server.ts"
import { User } from "@finance-tracker/db/user"
import { SessionModel } from "@finance-tracker/db/session"
import { refreshCookie, registerUser } from "./helpers.ts"

describe("authentication API", () => {
  it("registers a user, hashes the password, stores a refresh token, and omits secrets", async () => {
    const result = await registerUser(request(app))

    expect(result.response.status).toBe(201)
    expect(result.response.body).toMatchObject({
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: {
        accessToken: expect.any(String),
        userWithoutPassword: {
          username: result.credentials.username,
          email: result.credentials.email,
          currency: "USD",
        },
      },
    })
    expect(result.response.body.data.userWithoutPassword).not.toHaveProperty(
      "password"
    )
    expect(result.response.body.data.userWithoutPassword).not.toHaveProperty(
      "refreshToken"
    )

    const user = await User.findOne({ email: result.credentials.email }).lean()
    expect(user).not.toBeNull()
    expect(user?.password).not.toBe(result.credentials.password)
    expect(user?.password).toMatch(/^\$2[aby]?\$/)

    const session = await SessionModel.findOne({ userId: user?._id }).lean()
    expect(session).not.toBeNull()
    const cookieToken = result.cookie.split("=")[1]
    const hash = crypto.createHash("sha256").update(cookieToken).digest("hex")
    expect(session?.refreshTokenHash).toBe(hash)
  })

  it("rejects duplicate email addresses with a stable conflict response", async () => {
    await registerUser(request(app))

    const response = await request(app).post("/api/auth/register").send({
      username: "different-user",
      email: "alice@example.com",
      password: "correct-horse-battery",
      confirmPassword: "correct-horse-battery",
    })

    expect(response.status).toBe(409)
    expect(response.body).toMatchObject({
      statusCode: 409,
      success: false,
      code: "DUPLICATE_EMAIL",
      message: "Email is already registered",
      data: null,
    })
  })

  it("reports register validation failures with field paths and stable codes", async () => {
    const response = await request(app).post("/api/auth/register").send({
      username: "abc",
      email: "not-an-email",
      password: "short",
      confirmPassword: "different",
    })

    expect(response.status).toBe(400)
    expect(response.body).toMatchObject({
      statusCode: 400,
      success: false,
      code: "VALIDATION_ERROR",
      message: "Validation failed",
    })
    expect(response.body.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ["username"],
          code: "USERNAME_TOO_SHORT",
        }),
        expect.objectContaining({ path: ["email"], code: "INVALID_EMAIL" }),
        expect.objectContaining({
          path: ["password"],
          code: "PASSWORD_TOO_SHORT",
        }),
        expect.objectContaining({
          path: ["confirmPassword"],
          code: "PASSWORD_CONFIRMATION_MISMATCH",
        }),
      ])
    )
  })

  it("logs in by email and username and returns fresh credentials", async () => {
    const registered = await registerUser(request(app))

    const emailLogin = await request(app).post("/api/auth/login").send({
      identifier: registered.credentials.email,
      password: registered.credentials.password,
    })
    const usernameLogin = await request(app).post("/api/auth/login").send({
      identifier: registered.credentials.username,
      password: registered.credentials.password,
    })

    expect(emailLogin.status).toBe(200)
    expect(emailLogin.body).toMatchObject({
      statusCode: 200,
      success: true,
      data: {
        accessToken: expect.any(String),
        userWithoutPassword: {
          email: registered.credentials.email,
          username: registered.credentials.username,
        },
      },
    })
    expect(emailLogin.headers["set-cookie"]).toEqual(
      expect.arrayContaining([expect.stringContaining("HttpOnly")])
    )
    expect(usernameLogin.status).toBe(200)
    expect(usernameLogin.body.data.userWithoutPassword).not.toHaveProperty(
      "password"
    )
  })

  it("rejects an unknown account and an incorrect password", async () => {
    await registerUser(request(app))

    const unknown = await request(app).post("/api/auth/login").send({
      identifier: "missing@example.com",
      password: "correct-horse-battery",
    })
    const incorrect = await request(app).post("/api/auth/login").send({
      identifier: "alice@example.com",
      password: "wrong-password",
    })

    expect(unknown.status).toBe(404)
    expect(unknown.body).toMatchObject({
      statusCode: 404,
      success: false,
      code: "NOT_FOUND",
    })
    expect(incorrect.status).toBe(401)
    expect(incorrect.body).toMatchObject({
      statusCode: 401,
      success: false,
      code: "INVALID_PASSWORD",
    })
  })

  it("refreshes an access token only with the issued refresh cookie", async () => {
    const registered = await registerUser(request(app))

    const refreshed = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", registered.cookie)

    expect(refreshed.status).toBe(200)
    expect(refreshed.body).toMatchObject({
      statusCode: 200,
      success: true,
      message: "Access Token Refreshed",
      data: {
        accessToken: expect.any(String),
        user: {
          _id: registered.response.body.data.userWithoutPassword._id,
          email: registered.credentials.email,
        },
      },
    })
    expect(refreshed.body.data.user).not.toHaveProperty("password")
    expect(refreshed.body.data.user).not.toHaveProperty("refreshToken")

    const missingCookie = await request(app).post("/api/auth/refresh")
    expect(missingCookie.status).toBe(401)
    expect(missingCookie.body).toMatchObject({
      statusCode: 401,
      code: "UNAUTHORIZED",
    })
  })

  it("rejects missing, malformed, and tampered access tokens", async () => {
    const missing = await request(app).get("/api/transaction")
    const malformed = await request(app)
      .get("/api/transaction")
      .set("Authorization", "Basic not-a-bearer-token")
    const tampered = await request(app)
      .get("/api/transaction")
      .set("Authorization", "Bearer not.a.jwt")

    for (const response of [missing, malformed, tampered]) {
      expect(response.status).toBe(401)
      expect(response.body).toMatchObject({
        statusCode: 401,
        success: false,
        code: "UNAUTHORIZED",
      })
    }
  })

  it("rejects refresh tokens signed with the wrong secret and access tokens in request bodies", async () => {
    const user = await registerUser(request(app))
    const wrongRefresh = jwt.sign(
      { _id: user.response.body.data.userWithoutPassword._id },
      "wrong-secret",
      { expiresIn: "7d" }
    )

    const refresh = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", `refreshToken=${wrongRefresh}`)
    const bodyToken = await request(app)
      .get("/api/transaction")
      .send({ accessToken: user.accessToken })

    expect(refresh.status).toBe(401)
    expect(refresh.body).toMatchObject({
      statusCode: 401,
      code: "UNAUTHORIZED",
    })
    expect(bodyToken.status).toBe(401)
    expect(bodyToken.body).toMatchObject({
      statusCode: 401,
      code: "UNAUTHORIZED",
    })
  })

  it("supports returning and refreshing/logging out via JSON body refreshToken for mobile clients", async () => {
    const registered = await registerUser(request(app))
    expect(registered.response.body.data.refreshToken).toEqual(
      expect.any(String)
    )

    const loginResponse = await request(app).post("/api/auth/login").send({
      identifier: registered.credentials.email,
      password: registered.credentials.password,
    })

    expect(loginResponse.status).toBe(200)
    const mobileRefreshToken = loginResponse.body.data.refreshToken
    expect(mobileRefreshToken).toEqual(expect.any(String))

    const refreshed = await request(app)
      .post("/api/auth/refresh")
      .send({ refreshToken: mobileRefreshToken })

    expect(refreshed.status).toBe(200)
    expect(refreshed.body.data.accessToken).toEqual(expect.any(String))

    const loggedOut = await request(app)
      .post("/api/auth/logout")
      .send({ refreshToken: mobileRefreshToken })

    expect(loggedOut.status).toBe(200)

    const afterLogout = await request(app)
      .post("/api/auth/refresh")
      .send({ refreshToken: mobileRefreshToken })

    expect(afterLogout.status).toBe(401)
  })

  it("keeps existing browser and mobile sessions active when logging in from another device", async () => {
    const registered = await registerUser(request(app))
    const userId = registered.response.body.data.userWithoutPassword._id

    // Browser A logs in
    const browserALogin = await request(app).post("/api/auth/login").send({
      identifier: registered.credentials.email,
      password: registered.credentials.password,
    })
    expect(browserALogin.status).toBe(200)
    const browserACookie = refreshCookie(browserALogin)

    // Mobile logs in
    const mobileLogin = await request(app).post("/api/auth/login").send({
      identifier: registered.credentials.email,
      password: registered.credentials.password,
    })
    expect(mobileLogin.status).toBe(200)
    const mobileRefreshToken = mobileLogin.body.data.refreshToken as string

    // Browser B logs in
    const browserBLogin = await request(app).post("/api/auth/login").send({
      identifier: registered.credentials.username,
      password: registered.credentials.password,
    })
    expect(browserBLogin.status).toBe(200)
    const browserBCookie = refreshCookie(browserBLogin)

    const sessions = await SessionModel.find({ userId }).lean()
    expect(sessions).toHaveLength(4)

    // All previously logged-in sessions can still refresh
    const refreshA = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", browserACookie)
    const refreshMobile = await request(app)
      .post("/api/auth/refresh")
      .send({ refreshToken: mobileRefreshToken })
    const refreshB = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", browserBCookie)

    expect(refreshA.status).toBe(200)
    expect(refreshMobile.status).toBe(200)
    expect(refreshB.status).toBe(200)

    // Logging out on mobile only invalidates mobile's session
    const mobileLogout = await request(app)
      .post("/api/auth/logout")
      .send({ refreshToken: mobileRefreshToken })
    expect(mobileLogout.status).toBe(200)

    const mobileAfterLogout = await request(app)
      .post("/api/auth/refresh")
      .send({ refreshToken: mobileRefreshToken })
    const browserAAfterMobileLogout = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", browserACookie)

    expect(mobileAfterLogout.status).toBe(401)
    expect(browserAAfterMobileLogout.status).toBe(200)

    // Re-logging in from Browser A replaces only Browser A's session
    const browserARelogin = await request(app)
      .post("/api/auth/login")
      .set("Cookie", browserACookie)
      .send({
        identifier: registered.credentials.email,
        password: registered.credentials.password,
      })
    expect(browserARelogin.status).toBe(200)
    const browserANewCookie = refreshCookie(browserARelogin)

    const oldBrowserARefresh = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", browserACookie)
    const newBrowserARefresh = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", browserANewCookie)
    const browserBStillActive = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", browserBCookie)

    expect(oldBrowserARefresh.status).toBe(401)
    expect(newBrowserARefresh.status).toBe(200)
    expect(browserBStillActive.status).toBe(200)
  })
})
