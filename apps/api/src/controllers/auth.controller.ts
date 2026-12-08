import { type CookieOptions } from "express"
import crypto from "crypto"

import { User } from "@finance-tracker/db/user"
import { asyncHandler } from "../utils/async-handler.ts"
import { ApiResponse } from "../utils/api-response.ts"
import { AppError } from "../utils/api-errors.ts"
import { ERROR_CODES } from "@finance-tracker/shared/constants/errorCodes"
import { SessionModel } from "@finance-tracker/db/session"

const COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/api/auth",
}

const hashRefreshToken = (refreshToken: string) =>
  crypto.createHash("sha256").update(refreshToken).digest("hex")

const extractRefreshToken = (req: {
  cookies?: { refreshToken?: string }
  body?: { refreshToken?: string }
  headers: Record<string, string | string[] | undefined>
}) => {
  const headerToken = req.headers["x-refresh-token"]
  return (
    req.cookies?.refreshToken ||
    req.body?.refreshToken ||
    (typeof headerToken === "string" ? headerToken : undefined)
  )
}

const registerHandler = asyncHandler(async (req, res) => {
  const { name, username, email, password } = req.body
  const user = await User.create({
    name,
    username,
    email,
    password,
  })

  const refreshToken = user.generateRefreshToken()
  const accessToken = user.generateAccessToken()

  await SessionModel.create({
    userId: user._id,
    refreshTokenHash: hashRefreshToken(refreshToken),
  })

  const userObject = user.toObject()
  const { password: _password, ...userWithoutPassword } = userObject // stripping password and refresh token

  res
    .status(201)
    .cookie("refreshToken", refreshToken, COOKIE_OPTIONS)
    .json(
      new ApiResponse(
        201,
        { userWithoutPassword, accessToken, refreshToken },
        "User registered successfully"
      )
    )
})

const loginHandler = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body

  const user = await User.findOne({
    $or: [
      { email: identifier.trim().toLowerCase() },
      { username: identifier.trim() },
    ],
  })

  if (!user) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "")
  }
  const matchPassword = await user.comparePassword(password)

  if (!matchPassword) {
    throw new AppError(401, ERROR_CODES.INVALID_PASSWORD, "")
  }

  const userObject = user.toObject()
  const { password: _password, ...userWithoutPassword } = userObject // stripping password and refresh token

  // Only replace the caller's existing session if they sent one, preserving other devices
  const existingRefreshToken = extractRefreshToken(req)
  if (existingRefreshToken) {
    await SessionModel.deleteOne({
      userId: user._id,
      refreshTokenHash: hashRefreshToken(existingRefreshToken),
    })
  }

  const refreshToken = user.generateRefreshToken()
  const accessToken = user.generateAccessToken()

  await SessionModel.create({
    userId: user._id,
    refreshTokenHash: hashRefreshToken(refreshToken),
  })

  res
    .status(200)
    .cookie("refreshToken", refreshToken, COOKIE_OPTIONS)
    .json(
      new ApiResponse(
        200,
        { userWithoutPassword, accessToken, refreshToken },
        "User logged in successfully"
      )
    )
})

const refreshHandler = asyncHandler(async (req, res) => {
  // get the refresh token from cookie, JSON body, or header
  const liveUser = await User.findById(req.user?._id).select("-password")
  const incomingRefreshToken = extractRefreshToken(req)

  if (!incomingRefreshToken) {
    throw new AppError(401, ERROR_CODES.UNAUTHORIZED, "No Refresh Token Found")
  }

  if (!liveUser) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "User not found")
  }

  const session = await SessionModel.findOne({
    userId: liveUser._id,
    refreshTokenHash: hashRefreshToken(incomingRefreshToken),
  })

  if (!session) {
    throw new AppError(
      401,
      ERROR_CODES.UNAUTHORIZED,
      "Refresh token is expired or invalid. Please login again."
    )
  }

  const accessToken = liveUser.generateAccessToken()

  res.json(
    new ApiResponse(
      200,
      { accessToken, user: liveUser.toObject() },
      "Access Token Refreshed"
    )
  )
})

const logoutHandler = asyncHandler(async (req, res) => {
  const liveUser = await User.findById(req.user?._id)

  if (!liveUser) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "User not found")
  }

  const incomingRefreshToken = extractRefreshToken(req)
  if (incomingRefreshToken) {
    await SessionModel.deleteOne({
      userId: liveUser._id,
      refreshTokenHash: hashRefreshToken(incomingRefreshToken),
    })
  }

  res
    .status(200)
    .cookie("refreshToken", "", COOKIE_OPTIONS)
    .json(new ApiResponse(200, {}, "User logged out successfully"))
})
export { registerHandler, loginHandler, refreshHandler, logoutHandler }
