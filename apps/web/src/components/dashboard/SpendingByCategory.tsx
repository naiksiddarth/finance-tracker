import { CategorySpendingItem } from "../finance/CategorySpendingItem"
import { CreateCategoryDialog } from "./CreateCategoryDialog"
import type { CategorySpending } from "@/types/finance"

interface SpendingByCategoryProps {
  categories: CategorySpending[]
}

export function SpendingByCategory({ categories }: SpendingByCategoryProps) {
  return (
    <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h2 className="headline-sm font-semibold text-foreground">
            Spending by Category
          </h2>
          <p className="body-sm text-muted-foreground">
            October total breakdown
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="numeric-sm text-muted-foreground">
            {categories.length} Categories
          </span>
          <CreateCategoryDialog />
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {categories.map((category) => (
          <CategorySpendingItem
            key={category.name}
            name={category.name}
            amount={category.amount}
            percentage={category.percentage}
            colorClass={category.colorClass}
          />
        ))}
      </div>
    </div>
  )
}
