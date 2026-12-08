import { cn } from "@workspace/ui/lib/utils"
import { ArrowDownRight, ArrowLeftRight, ArrowUpRight } from "lucide-react"

export type TransactionType = "expense" | "income" | "transfer"

interface TransactionTypeSelectorProps {
  value: TransactionType
  onChange: (value: TransactionType) => void
  disabled?: boolean
  className?: string
}

export function TransactionTypeSelector({
  value,
  onChange,
  disabled = false,
  className,
}: TransactionTypeSelectorProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-3 rounded-lg border border-border bg-background p-1",
        className
      )}
    >
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange("expense")}
        className={cn(
          "flex flex-col items-center justify-center gap-1 rounded-md px-3 py-3 text-sm transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-60",
          value === "expense"
            ? "border border-destructive/20 bg-destructive/10 text-destructive shadow-sm"
            : "border border-transparent text-muted-foreground hover:bg-muted/50"
        )}
      >
        <div className="flex items-center gap-1.5">
          <ArrowUpRight
            className={cn("h-4 w-4", value === "expense" && "text-destructive")}
          />
          <span className="font-semibold text-foreground">Expense</span>
        </div>
        <span
          className={cn(
            "text-xs",
            value === "expense" ? "text-destructive" : "text-muted-foreground"
          )}
        >
          Money Out
        </span>
      </button>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange("income")}
        className={cn(
          "flex flex-col items-center justify-center gap-1 rounded-md px-3 py-3 text-sm transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-60",
          value === "income"
            ? "border border-success/20 bg-success/10 text-success shadow-sm"
            : "border border-transparent text-muted-foreground hover:bg-muted/50"
        )}
      >
        <div className="flex items-center gap-1.5">
          <ArrowDownRight
            className={cn("h-4 w-4", value === "income" && "text-success")}
          />
          <span className="font-semibold text-foreground">Income</span>
        </div>
        <span
          className={cn(
            "text-xs",
            value === "income" ? "text-success" : "text-muted-foreground"
          )}
        >
          Money In
        </span>
      </button>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange("transfer")}
        className={cn(
          "flex flex-col items-center justify-center gap-1 rounded-md px-3 py-3 text-sm transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-60",
          value === "transfer"
            ? "border border-primary/25 bg-primary/10 text-primary shadow-sm"
            : "border border-transparent text-muted-foreground hover:bg-muted/50"
        )}
      >
        <div className="flex items-center gap-1.5">
          <ArrowLeftRight
            className={cn("h-4 w-4", value === "transfer" && "text-primary")}
          />
          <span className="font-semibold text-foreground">Transfer</span>
        </div>
        <span
          className={cn(
            "text-xs",
            value === "transfer" ? "text-primary" : "text-muted-foreground"
          )}
        >
          Move Funds
        </span>
      </button>
    </div>
  )
}
