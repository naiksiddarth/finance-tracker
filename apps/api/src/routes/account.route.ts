import { Router } from "express"
import {
  getAccounts,
  createAccount,
} from "../controllers/accounts.controller.ts"
import { createAccountSchema } from "@finance-tracker/validation/account"
import { validate } from "../validators/validator.ts"
import { verifyAccessToken } from "../middlewares/verifyJwt.middleware.ts"

const accountRouter = Router()

accountRouter.get("/", verifyAccessToken, getAccounts)
accountRouter.post(
  "/",
  verifyAccessToken,
  validate(createAccountSchema),
  createAccount
)

export { accountRouter }
