import mongoose from "mongoose"

interface IMetricSchema {
  user: mongoose.Types.ObjectId
  month: Date
  income: number
  expense: number
  netCashFlow: number
  weeklySummary: {
    week: number
    income: number
    expense: number
    netCashFlow: number
    categories: {
      categoryId: mongoose.Types.ObjectId
      amount: number
    }[]
  }[]
  categories: {
    categoryId: mongoose.Types.ObjectId
    amount: number
  }[]
}

const MetricSchema = new mongoose.Schema<IMetricSchema>({
  user: {
    type: mongoose.Types.ObjectId,
    required: true,
  },
  month: {
    type: Date,
    required: true,
  },
  income: {
    type: Number,
    required: true,
  },
  expense: {
    type: Number,
    required: true,
  },
  netCashFlow: {
    type: Number,
    required: true,
  },
  weeklySummary: {
    type: [
      {
        _id: false,
        week: { type: Number, required: true },
        income: { type: Number, required: true },
        expense: { type: Number, required: true },
        netCashFlow: { type: Number, required: true },
        categories: {
          type: [
            {
              _id: false,
              categoryId: {
                type: mongoose.Schema.Types.ObjectId,
                required: true,
              },
              amount: { type: Number, required: true },
            },
          ],
          default: [],
        },
      },
    ],
    default: [],
  },
  categories: {
    type: [
      {
        _id: false,
        categoryId: { type: mongoose.Types.ObjectId, required: true },
        amount: { type: Number, required: true },
      },
    ],
    default: [],
  },
})

MetricSchema.index({ user: 1, month: 1 }, { unique: true })

const Metric = mongoose.model("Metric", MetricSchema)

export { Metric }
