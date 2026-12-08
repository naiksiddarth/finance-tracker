import { Router } from "express"

import {
  getUser,
  updateCurrency,
  updateUserProfile,
} from "../controllers/user.controller.ts"
import { verifyAccessToken } from "../middlewares/verifyJwt.middleware.ts"
import { validate } from "../validators/validator.ts"
import {
  updateCurrencySchema,
  updateUserProfileSchema,
} from "@finance-tracker/validation/user"

const userRouter = Router()

userRouter.get("/", verifyAccessToken, getUser)
userRouter.put(
  "/",
  verifyAccessToken,
  validate(updateUserProfileSchema),
  updateUserProfile
)
userRouter.put(
  "/currency",
  verifyAccessToken,
  validate(updateCurrencySchema),
  updateCurrency
)

export { userRouter }
