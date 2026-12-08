import "dotenv/config"
import { app } from "./server.js"
import mongoose from "mongoose"

import { ensureDefaultCategories } from "@finance-tracker/shared/cache/category"

const MONGODB_URI = process.env.MONGODB_URI
const PORT = process.env.PORT || 3131

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI is not set. Add it to apps/api/.env")
}
mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log("Connected to MongoDB")
    await ensureDefaultCategories()
    app.listen(PORT, () => console.log(`Server listening on port ${PORT}`))
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err)
    process.exit(1)
  })
