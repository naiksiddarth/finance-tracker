import * as React from "react"
import {
  BudgetBucket,
  BudgetMode,
  BudgetStatus,
  type BudgetBucket as BudgetBucketValue,
  type BudgetMode as BudgetModeValue,
  type BudgetStatus as BudgetStatusValue,
} from "@finance-tracker/shared/constants/budget"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"
import { useAuth } from "@/hooks/use-auth"
import {
  useBudget,
  usePatchCategoryBudget,
  useUpsertBudget,
} from "@/hooks/use-budget"
import { formatCurrency } from "@/lib/currency"
import type { CategoryBudgetRow } from "@/types/budget"

const BUCKET_META: Record<
  BudgetBucketValue,
  { label: string; description: string }
> = {
  [BudgetBucket.NEED]: {
    label: "Needs",
    description: "Essentials like rent, utilities, groceries & healthcare",
  },
  [BudgetBucket.WANT]: {
    label: "Wants",
    description: "Dining, shopping, entertainment & travel",
  },
  [BudgetBucket.SAVING]: {
    label: "Savings",
    description: "Investments, savings goals & unspent surplus",
  },
}

const BUCKET_ORDER: BudgetBucketValue[] = [
  BudgetBucket.NEED,
  BudgetBucket.WANT,
  BudgetBucket.SAVING,
]

function getCurrentMonthKey(): string {
  const now = new Date()
  const year = now.getUTCFullYear()
  const month = String(now.getUTCMonth() + 1).padStart(2, "0")
  return `${year}-${month}`
}

function getRecentMonths(count = 12): Array<{ key: string; label: string }> {
  const options: Array<{ key: string; label: string }> = []
  const base = new Date()
  for (let i = 0; i < count; i += 1) {
    const d = new Date(
      Date.UTC(base.getUTCFullYear(), base.getUTCMonth() - i, 1)
    )
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`
    const label = d.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    })
    options.push({ key, label })
  }
  return options
}

function statusBadgeClass(status: BudgetStatusValue) {
  if (status === BudgetStatus.EXCEEDED) {
    return "border-destructive/30 bg-destructive/15 text-destructive"
  }
  if (status === BudgetStatus.WARNING) {
    return "border-amber-500/30 bg-amber-500/15 text-amber-600 dark:text-amber-400"
  }
  return "border-success/30 bg-success/15 text-success"
}

function statusLabel(status: BudgetStatusValue) {
  if (status === BudgetStatus.EXCEEDED) return "Exceeded"
  if (status === BudgetStatus.WARNING) return "Near limit"
  return "On track"
}

function barColorClass(status: BudgetStatusValue) {
  if (status === BudgetStatus.EXCEEDED) return "bg-destructive"
  if (status === BudgetStatus.WARNING) return "bg-amber-500"
  return "bg-primary"
}

export function Budgets() {
  const { currency } = useAuth()
  const monthOptions = React.useMemo(() => getRecentMonths(12), [])
  const [selectedMonth, setSelectedMonth] = React.useState(getCurrentMonthKey)
  const [bucketFilter, setBucketFilter] = React.useState<
    "all" | BudgetBucketValue
  >("all")

  const { data: summary, isLoading, isError } = useBudget(selectedMonth)
  const upsertBudget = useUpsertBudget(selectedMonth)
  const patchCategoryBudget = usePatchCategoryBudget(selectedMonth)

  // Targets editor state
  const [isEditingTargets, setIsEditingTargets] = React.useState(false)
  const [draftMode, setDraftMode] = React.useState<BudgetModeValue>(
    BudgetMode.PERCENTAGE
  )
  const [draftIncomeTarget, setDraftIncomeTarget] = React.useState("")
  const [draftNeed, setDraftNeed] = React.useState("50")
  const [draftWant, setDraftWant] = React.useState("30")
  const [draftSaving, setDraftSaving] = React.useState("20")
  const [draftAlertPct, setDraftAlertPct] = React.useState("80")
  const [targetsMessage, setTargetsMessage] = React.useState<string | null>(
    null
  )

  // Category inline limit drafts (undefined = fall back to server row.limit)
  const [limitDrafts, setLimitDrafts] = React.useState<Record<string, string>>(
    {}
  )

  const openTargetsEditor = () => {
    if (summary) {
      setDraftMode(summary.mode)
      setDraftIncomeTarget(
        summary.monthlyIncomeTarget !== null
          ? String(summary.monthlyIncomeTarget)
          : ""
      )
      setDraftNeed(String(summary.allocations.need))
      setDraftWant(String(summary.allocations.want))
      setDraftSaving(String(summary.allocations.saving))
      setDraftAlertPct(String(summary.alertThresholdPct))
    }
    setTargetsMessage(null)
    setIsEditingTargets((prev) => !prev)
  }

  const handleSaveTargets = async (e: React.FormEvent) => {
    e.preventDefault()
    setTargetsMessage(null)

    const need = Number(draftNeed || 0)
    const want = Number(draftWant || 0)
    const saving = Number(draftSaving || 0)
    const alertThresholdPct = Number(draftAlertPct || 80)

    if (
      !Number.isFinite(need) ||
      !Number.isFinite(want) ||
      !Number.isFinite(saving) ||
      need < 0 ||
      want < 0 ||
      saving < 0
    ) {
      setTargetsMessage("Bucket values must be non-negative numbers.")
      return
    }

    if (draftMode === BudgetMode.PERCENTAGE) {
      const sum = Math.round((need + want + saving) * 100) / 100
      if (Math.abs(sum - 100) > 0.01) {
        setTargetsMessage(`Percentages must sum to 100% (currently ${sum}%).`)
        return
      }
    }

    if (
      !Number.isFinite(alertThresholdPct) ||
      alertThresholdPct < 50 ||
      alertThresholdPct > 100
    ) {
      setTargetsMessage("Alert threshold must be between 50% and 100%.")
      return
    }

    const monthlyIncomeTarget =
      draftIncomeTarget.trim().length > 0 ? Number(draftIncomeTarget) : null

    if (
      monthlyIncomeTarget !== null &&
      (!Number.isFinite(monthlyIncomeTarget) || monthlyIncomeTarget < 0)
    ) {
      setTargetsMessage("Income baseline must be a non-negative number.")
      return
    }

    try {
      await upsertBudget.mutateAsync({
        mode: draftMode,
        monthlyIncomeTarget,
        allocations: { need, want, saving },
        alertThresholdPct: Math.round(alertThresholdPct),
      })
      setIsEditingTargets(false)
    } catch (error) {
      setTargetsMessage(
        error instanceof Error ? error.message : "Failed to save budget plan."
      )
    }
  }

  const handleBucketChange = async (
    row: CategoryBudgetRow,
    bucket: BudgetBucketValue
  ) => {
    await patchCategoryBudget.mutateAsync({
      categoryId: row.categoryId,
      bucket,
    })
  }

  const handleSaveCategoryLimit = async (
    row: CategoryBudgetRow,
    clear = false
  ) => {
    const raw = (
      limitDrafts[row.categoryId] ??
      (row.limit !== null ? String(row.limit) : "")
    ).trim()
    let limit: number | null = null
    if (!clear && raw.length > 0) {
      const parsed = Number(raw)
      if (!Number.isFinite(parsed) || parsed <= 0) return
      limit = parsed
    }
    await patchCategoryBudget.mutateAsync({
      categoryId: row.categoryId,
      bucket: row.bucket,
      limit,
    })
    setLimitDrafts((prev) => {
      const next = { ...prev }
      delete next[row.categoryId]
      return next
    })
  }

  const visibleCategories = React.useMemo(() => {
    if (!summary) return []
    if (bucketFilter === "all") return summary.categories
    return summary.categories.filter((row) => row.bucket === bucketFilter)
  }, [summary, bucketFilter])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="headline-lg font-bold text-foreground">Budgets</h1>
          <p className="body-sm text-muted-foreground">
            Track your 50/30/20 Needs, Wants &amp; Savings targets and
            per-category monthly caps.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="h-9 rounded-md border border-border bg-card px-3 text-sm text-foreground"
          >
            {monthOptions.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>

          <Button onClick={openTargetsEditor} variant="outline" size="sm">
            {isEditingTargets ? "Close Editor" : "Edit Targets"}
          </Button>
        </div>
      </div>

      {isEditingTargets && (
        <Card className="rounded-lg border border-border bg-card">
          <CardContent className="p-5">
            <form onSubmit={handleSaveTargets} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="headline-sm font-semibold text-foreground">
                  Configure Plan Targets
                </h2>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={
                      draftMode === BudgetMode.PERCENTAGE
                        ? "default"
                        : "outline"
                    }
                    onClick={() => setDraftMode(BudgetMode.PERCENTAGE)}
                  >
                    50/30/20 (%)
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={
                      draftMode === BudgetMode.FIXED ? "default" : "outline"
                    }
                    onClick={() => setDraftMode(BudgetMode.FIXED)}
                  >
                    Fixed Amount
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {draftMode === BudgetMode.PERCENTAGE && (
                  <label className="space-y-1 text-sm">
                    <span className="text-muted-foreground">
                      Income Baseline (optional)
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={draftIncomeTarget}
                      onChange={(e) => setDraftIncomeTarget(e.target.value)}
                      placeholder="Actual income"
                      className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
                    />
                  </label>
                )}

                <label className="space-y-1 text-sm">
                  <span className="text-muted-foreground">
                    Needs ({draftMode === BudgetMode.PERCENTAGE ? "%" : "amt"})
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={draftNeed}
                    onChange={(e) => setDraftNeed(e.target.value)}
                    className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
                  />
                </label>

                <label className="space-y-1 text-sm">
                  <span className="text-muted-foreground">
                    Wants ({draftMode === BudgetMode.PERCENTAGE ? "%" : "amt"})
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={draftWant}
                    onChange={(e) => setDraftWant(e.target.value)}
                    className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
                  />
                </label>

                <label className="space-y-1 text-sm">
                  <span className="text-muted-foreground">
                    Savings ({draftMode === BudgetMode.PERCENTAGE ? "%" : "amt"}
                    )
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={draftSaving}
                    onChange={(e) => setDraftSaving(e.target.value)}
                    className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
                  />
                </label>

                <label className="space-y-1 text-sm">
                  <span className="text-muted-foreground">
                    Alert Threshold (%)
                  </span>
                  <input
                    type="number"
                    min="50"
                    max="100"
                    value={draftAlertPct}
                    onChange={(e) => setDraftAlertPct(e.target.value)}
                    className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
                  />
                </label>
              </div>

              {targetsMessage && (
                <p className="text-sm text-destructive">{targetsMessage}</p>
              )}

              <div className="flex items-center justify-end gap-2">
                {draftMode === BudgetMode.PERCENTAGE && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setDraftNeed("50")
                      setDraftWant("30")
                      setDraftSaving("20")
                    }}
                  >
                    Reset 50/30/20
                  </Button>
                )}
                <Button
                  type="submit"
                  size="sm"
                  disabled={upsertBudget.isPending}
                >
                  {upsertBudget.isPending ? "Saving..." : "Save Plan"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {isLoading && !summary ? (
        <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
          Loading budget summary...
        </div>
      ) : isError && !summary ? (
        <div className="rounded-lg border border-destructive/30 bg-card p-6 text-sm text-destructive">
          Failed to load budget summary.
        </div>
      ) : summary ? (
        <>
          {/* Bucket Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            {BUCKET_ORDER.map((bucketKey) => {
              const bucket = summary.buckets[bucketKey]
              const meta = BUCKET_META[bucketKey]
              const pct = Math.min(Math.max(bucket.pctUsed, 0), 100)
              return (
                <Card
                  key={bucketKey}
                  className="rounded-lg border border-border bg-card"
                >
                  <CardContent className="space-y-3 p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="headline-sm font-semibold text-foreground">
                            {meta.label}
                          </h3>
                          <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
                            {summary.mode === BudgetMode.PERCENTAGE
                              ? `${bucket.allocation}%`
                              : "Fixed"}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {meta.description}
                        </p>
                      </div>

                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-xs font-medium",
                          statusBadgeClass(bucket.status)
                        )}
                      >
                        {bucketKey === BudgetBucket.SAVING &&
                        bucket.actual >= bucket.target &&
                        bucket.target > 0
                          ? "Goal met"
                          : statusLabel(bucket.status)}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-semibold text-foreground">
                        {formatCurrency(bucket.actual, currency)}
                      </span>
                      <span className="text-muted-foreground">
                        of {formatCurrency(bucket.target, currency)}
                      </span>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn(
                          "h-2 rounded-full",
                          barColorClass(bucket.status)
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    {bucketKey === BudgetBucket.SAVING ? (
                      <p className="text-xs text-muted-foreground">
                        Explicit saved:{" "}
                        {formatCurrency(
                          summary.buckets.saving.explicitSaved,
                          currency
                        )}{" "}
                        • Surplus:{" "}
                        {formatCurrency(
                          summary.buckets.saving.unspentSurplus,
                          currency
                        )}
                      </p>
                    ) : bucket.allocatedCategoryCaps > 0 ? (
                      <p
                        className={cn(
                          "text-xs",
                          bucket.target > 0 &&
                            bucket.allocatedCategoryCaps > bucket.target
                            ? "text-destructive"
                            : "text-muted-foreground"
                        )}
                      >
                        Category caps:{" "}
                        {formatCurrency(bucket.allocatedCategoryCaps, currency)}
                      </p>
                    ) : null}
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Categories Table */}
          <Card className="rounded-lg border border-border bg-card">
            <CardContent className="space-y-4 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="headline-sm font-semibold text-foreground">
                    Category Budgets
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Assign each expense category to Needs, Wants, or Savings and
                    optionally set a monthly cap.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(["all", ...BUCKET_ORDER] as const).map((filterKey) => (
                    <Button
                      key={filterKey}
                      size="sm"
                      variant={
                        bucketFilter === filterKey ? "default" : "outline"
                      }
                      onClick={() => setBucketFilter(filterKey)}
                    >
                      {filterKey === "all"
                        ? "All"
                        : BUCKET_META[filterKey].label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-border">
                {visibleCategories.map((row) => (
                  <div
                    key={row.categoryId}
                    className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">
                          {row.name}
                        </span>
                        {row.limit !== null && (
                          <span
                            className={cn(
                              "rounded-full border px-2 py-0.5 text-xs font-medium",
                              statusBadgeClass(row.status)
                            )}
                          >
                            {row.pctUsed}% • {statusLabel(row.status)}
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-muted-foreground">
                        Spent {formatCurrency(row.spent, currency)}
                        {row.limit !== null
                          ? ` of ${formatCurrency(row.limit, currency)}`
                          : " • No cap"}
                      </div>

                      {row.limit !== null && (
                        <div className="h-1.5 w-full max-w-md overflow-hidden rounded-full bg-muted">
                          <div
                            className={cn(
                              "h-1.5 rounded-full",
                              barColorClass(row.status)
                            )}
                            style={{
                              width: `${Math.min(Math.max(row.pctUsed ?? 0, 0), 100)}%`,
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={row.bucket}
                        disabled={patchCategoryBudget.isPending}
                        onChange={(e) =>
                          handleBucketChange(
                            row,
                            e.target.value as BudgetBucketValue
                          )
                        }
                        className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground"
                      >
                        <option value={BudgetBucket.NEED}>Need</option>
                        <option value={BudgetBucket.WANT}>Want</option>
                        <option value={BudgetBucket.SAVING}>Saving</option>
                      </select>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Monthly cap"
                        value={
                          limitDrafts[row.categoryId] ??
                          (row.limit !== null ? String(row.limit) : "")
                        }
                        onChange={(e) =>
                          setLimitDrafts((prev) => ({
                            ...prev,
                            [row.categoryId]: e.target.value,
                          }))
                        }
                        className="h-8 w-28 rounded-md border border-border bg-background px-2.5 text-xs text-foreground"
                      />

                      <Button
                        size="sm"
                        variant="outline"
                        disabled={patchCategoryBudget.isPending}
                        onClick={() => handleSaveCategoryLimit(row, false)}
                      >
                        Save
                      </Button>

                      {row.limit !== null && (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={patchCategoryBudget.isPending}
                          onClick={() => handleSaveCategoryLimit(row, true)}
                        >
                          Clear
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  )
}
