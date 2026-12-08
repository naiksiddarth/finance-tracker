import { AlertTriangle, CheckCircle } from "lucide-react"
import { Link } from "react-router-dom"
import type { BudgetSnapshot as BudgetSnapshotType } from "@/types/finance"
import { cn } from "@workspace/ui/lib/utils"
import { useAuth } from "@/hooks/use-auth"
import { formatCurrency } from "@/lib/currency"

interface BudgetSnapshotProps {
  snapshot: BudgetSnapshotType
}

export function BudgetSnapshot({ snapshot }: BudgetSnapshotProps) {
  const { currency } = useAuth()
  const percentageUsed =
    snapshot.limit > 0 ? Math.round((snapshot.spent / snapshot.limit) * 100) : 0

  const formattedSpent = formatCurrency(snapshot.spent, currency)
  const formattedLimit = formatCurrency(snapshot.limit, currency)

  return (
    <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <h2 className="headline-sm font-semibold text-foreground">
            Monthly Budget Snapshot
          </h2>
          <Link
            to="/budgets"
            className="text-xs font-medium text-primary hover:underline"
          >
            Manage
          </Link>
        </div>
        <span className="numeric-sm font-semibold text-foreground">
          {snapshot.limit > 0 ? `${percentageUsed}% Used` : "No Limit"}
        </span>
      </div>

      <div className="mt-2">
        <div className="mb-1.5 flex justify-between body-sm text-muted-foreground">
          <span>{formattedSpent} spent</span>
          <span className="numeric-sm text-muted-foreground">
            {formattedLimit} limit
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-2 rounded-full bg-primary"
            style={{ width: `${Math.min(Math.max(percentageUsed, 0), 100)}%` }}
          ></div>
        </div>
      </div>

      <div className="mt-5 space-y-2.5 border-t border-border pt-4">
        {snapshot.alerts.map((alert, index) => {
          const isWarning = alert.status === "warning"
          return (
            <div
              key={index}
              className={cn(
                "flex items-start justify-between rounded-lg border p-3",
                isWarning
                  ? "border-destructive/20 bg-destructive/20"
                  : "border-success/20 bg-success/20"
              )}
            >
              <div className="flex items-start gap-2.5">
                {isWarning ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 text-destructive" />
                ) : (
                  <CheckCircle className="mt-0.5 h-4 w-4 text-success" />
                )}
                <div>
                  <div className="label-md font-semibold text-foreground">
                    {alert.title}
                  </div>
                  <div className="body-sm text-muted-foreground">
                    {alert.description}
                  </div>
                </div>
              </div>
              <span
                className={cn(
                  "label-sm font-semibold",
                  isWarning ? "text-destructive" : "text-success"
                )}
              >
                {isWarning ? "Warning" : "On Track"}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
