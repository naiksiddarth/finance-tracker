import { Router } from "express"
import {
  getAccounts,
  createAccount,
  updateAccount,
} from "../controllers/accounts.controller.ts"
import {
  createAccountSchema,
  updateAccountSchema,
} from "@finance-tracker/validation/account"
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
accountRouter.put(
  "/",
  verifyAccessToken,
  validate(updateAccountSchema),
  updateAccount
)

export { accountRouter }
