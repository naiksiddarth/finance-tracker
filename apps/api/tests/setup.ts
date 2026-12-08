import mongoose from "mongoose"
import { MongoMemoryReplSet } from "mongodb-memory-server"
import { afterAll, afterEach, beforeAll } from "vitest"

import { Metric } from "@finance-tracker/db/metrics"
import { Transaction } from "@finance-tracker/db/transaction"
import { Account } from "@finance-tracker/db/account"
import { Budget } from "@finance-tracker/db/budget"
import { User } from "@finance-tracker/db/user"
import { SessionModel } from "@finance-tracker/db/session"

let mongoServer: MongoMemoryReplSet

beforeAll(async () => {
  process.env.ACCESS_TOKEN_SECRET = "test-access-secret-with-enough-entropy"
  process.env.REFRESH_TOKEN_SECRET = "test-refresh-secret-with-enough-entropy"
  process.env.NODE_ENV = "test"

  mongoServer = await MongoMemoryReplSet.create()
  await mongoose.connect(mongoServer.getUri())
  await Promise.all([
    User.syncIndexes(),
    Account.syncIndexes(),
    Budget.syncIndexes(),
    Transaction.syncIndexes(),
    Metric.syncIndexes(),
    SessionModel.syncIndexes(),
  ])
})

afterEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Account.deleteMany({}),
    Budget.deleteMany({}),
    Transaction.deleteMany({}),
    Metric.deleteMany({}),
    SessionModel.deleteMany({}),
  ])
})

afterAll(async () => {
  await mongoose.disconnect()
  await mongoServer.stop()
})
