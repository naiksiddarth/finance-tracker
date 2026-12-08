import { Router } from "express"
import {
  patchCategoryBudgetSchema,
  upsertBudgetSchema,
} from "@finance-tracker/validation/budget"
import {
  getBudget,
  patchCategoryBudget,
  upsertBudget,
} from "../controllers/budget.controller.ts"
import { verifyAccessToken } from "../middlewares/verifyJwt.middleware.ts"
import { validate } from "../validators/validator.ts"

const budgetRouter = Router()

budgetRouter.get("/", verifyAccessToken, getBudget)
budgetRouter.put(
  "/",
  verifyAccessToken,
  validate(upsertBudgetSchema),
  upsertBudget
)
budgetRouter.patch(
  "/category",
  verifyAccessToken,
  validate(patchCategoryBudgetSchema),
  patchCategoryBudget
)

export { budgetRouter }
