export interface Category {
  _id: string
  name: string
  type: "income" | "expense"
  description?: string
  isDefault: boolean
}
