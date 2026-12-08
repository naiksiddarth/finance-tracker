import * as React from "react"
import {
  Wallet,
  ArrowDownCircle,
  ArrowUpCircle,
  PiggyBank,
  Download,
} from "lucide-react"
import { BudgetStatus } from "@finance-tracker/shared/constants/budget"
import { Button } from "@workspace/ui/components/button"
import { ButtonGroup } from "@workspace/ui/components/button-group"
import { Card, CardContent } from "@workspace/ui/components/card"
import { useAuth } from "@/hooks/use-auth"
import { useBudget } from "@/hooks/use-budget"
import { formatCurrency } from "@/lib/currency"
import { apiRequest } from "@/api/client"
import { TRANSACTIONS_CHANGED_EVENT } from "@/lib/transactions"
import type {
  BudgetSnapshot as BudgetSnapshotType,
  Transaction,
} from "@/types/finance"
import { useCategories } from "@/hooks/use-categories"

import { MetricCard } from "../components/finance/MetricCard"
import { IncomeExpenseChart } from "../components/dashboard/IncomeExpenseChart"
import { RecentTransactions } from "../components/dashboard/RecentTransactions"
import { SpendingByCategory } from "../components/dashboard/SpendingByCategory"
import { BudgetSnapshot } from "../components/dashboard/BudgetSnapshot"
import {
  getDashboardDateRange,
  type DashboardDateRange,
} from "@/lib/dashboard-date-range"

interface DashboardMetrics {
  income: number
  expense: number
  netCashFlow: number
  categories: {
    categoryId: string
    amount: number
  }[]
  totalBalance: number
  cashFlowSummary: {
    period: "week" | "month"
    summary: {
      label: string
      income: number
      expense: number
      netCashFlow: number
      categories: {
        categoryId: string
        amount: number
      }[]
    }[]
  }
}

export function Dashboard() {
  const { user, currency } = useAuth()
  const { data: categories = [] } = useCategories()
  const { data: budgetSummary } = useBudget()
  const [transactions, setTransactions] = React.useState<Transaction[]>([])
  const [isLoadingTransactions, setIsLoadingTransactions] = React.useState(true)
  const [metrics, setMetrics] = React.useState<DashboardMetrics | null>(null)
  const [isLoadingMetrics, setIsLoadingMetrics] = React.useState(true)
  const [selectedPeriod, setSelectedPeriod] = React.useState<
    "thisMonth" | "last30Days" | "yearToDate"
  >("thisMonth")
  const [dateRange, setDateRange] = React.useState<DashboardDateRange>(() =>
    getDashboardDateRange("thisMonth", new Date())
  )

  React.useEffect(() => {
    async function loadMetrics() {
      try {
        setIsLoadingMetrics(true)
        setMetrics(null)
        const query = new URLSearchParams({
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
        })
        const response = await apiRequest<{ data: DashboardMetrics }>(
          `/metrics?${query.toString()}`
        )
        setMetrics(response.data)
      } catch (error) {
        console.error("Failed to load metrics", error)
      } finally {
        setIsLoadingMetrics(false)
      }
    }

    void loadMetrics()

    window.addEventListener(TRANSACTIONS_CHANGED_EVENT, loadMetrics)

    return () => {
      window.removeEventListener(TRANSACTIONS_CHANGED_EVENT, loadMetrics)
    }
  }, [dateRange])

  React.useEffect(() => {
    async function loadTransactions() {
      try {
        const response = await apiRequest<{
          data: Array<{
            _id: string
            amount: number
            type: "debit" | "credit" | "transfer"
            date: string
          }>
        }>("/transaction")
        // console.log(response.data)

        setTransactions(
          [...response.data]
            .sort(
              (first, second) =>
                new Date(second.date).getTime() - new Date(first.date).getTime()
            )
            .slice(0, 5)
            .map((transaction) => ({
              id: transaction._id,
              date: transaction.date,
              displayDate: new Date(transaction.date).toLocaleDateString(
                "en-US",
                {
                  month: "short",
                  day: "numeric",
                }
              ),
              description:
                transaction.type === "transfer"
                  ? "Account transfer"
                  : transaction.type === "credit"
                    ? "Income transaction"
                    : "Expense transaction",
              category:
                transaction.type === "transfer"
                  ? "Transfer"
                  : transaction.type === "credit"
                    ? "Income"
                    : "Expense",
              type: transaction.type,
              amount: transaction.amount,
            }))
        )
      } catch (error) {
        console.error("Failed to load transactions", error)
      } finally {
        setIsLoadingTransactions(false)
      }
    }

    void loadTransactions()

    window.addEventListener(TRANSACTIONS_CHANGED_EVENT, loadTransactions)

    return () => {
      window.removeEventListener(TRANSACTIONS_CHANGED_EVENT, loadTransactions)
    }
  }, [])

  const metricIcons = [
    <Wallet key="1" className="h-5 w-5 text-muted-foreground" />,
    <ArrowDownCircle key="2" className="h-5 w-5 text-success" />,
    <ArrowUpCircle key="3" className="h-5 w-5 text-destructive" />,
    <PiggyBank key="4" className="h-5 w-5 text-muted-foreground" />,
  ]

  const metricCards = [
    {
      title: "Total Balance",
      value: metrics?.totalBalance,
      trend: "up" as const,
      trendValue: undefined,
      subtitle: "across all transactions",
    },
    {
      title: "Total Income",
      value: metrics?.income,
      trend: undefined,
      trendValue: undefined,
      subtitle: "this month",
    },
    {
      title: "Total Expenses",
      value: metrics?.expense,
      trend: undefined,
      trendValue: undefined,
      subtitle: "this month",
    },
    {
      title: "Net Cash Flow",
      value: metrics?.netCashFlow,
      trend:
        metrics && metrics.netCashFlow >= 0
          ? ("up" as const)
          : ("down" as const),
      trendValue: undefined,
      subtitle: "this month",
    },
  ]

  function selectPeriod(period: "thisMonth" | "last30Days" | "yearToDate") {
    setIsLoadingMetrics(true)
    setMetrics(null)
    setSelectedPeriod(period)
    setDateRange(getDashboardDateRange(period, new Date()))
  }

  const cashFlowSummary = metrics?.cashFlowSummary ?? {
    period: "week" as const,
    summary: [],
  }
  const averageExpense = cashFlowSummary.summary.length
    ? cashFlowSummary.summary.reduce(
        (total, summary) => total + summary.expense,
        0
      ) / cashFlowSummary.summary.length
    : 0
  const categorySpending = React.useMemo(() => {
    const spending = new Map<string, number>()

    for (const summary of cashFlowSummary.summary) {
      for (const category of summary.categories) {
        spending.set(
          category.categoryId,
          (spending.get(category.categoryId) ?? 0) + category.amount
        )
      }
    }

    const total = [...spending.values()].reduce(
      (sum, amount) => sum + amount,
      0
    )
    return [...spending.entries()]
      .map(([categoryId, amount]) => {
        const category = categories.find((item) => item._id === categoryId)
        return {
          name: category?.name ?? "Unknown category",
          amount,
          percentage: total ? Math.round((amount / total) * 100) : 0,
          colorClass: "bg-primary",
        }
      })
      .sort((first, second) => second.amount - first.amount)
  }, [categories, cashFlowSummary.summary])

  return (
    <div className="flex flex-col gap-6">
      {/* PAGE HEADER ROW */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="headline-lg text-foreground">Dashboard</h1>
          <p className="mt-0.5 body-md text-muted-foreground">
            Welcome back {user?.name || ""}. Here is your financial overview for
            October.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          {/* Date Range Filter Pill Group */}
          <ButtonGroup className="inline-flex items-center gap-1 rounded-lg border border-border bg-card p-0.5 *:data-[slot=button]:rounded-md!">
            <Button
              variant={selectedPeriod === "thisMonth" ? "default" : "ghost"}
              size="sm"
              className={`h-7 rounded-md px-3 label-md ${
                selectedPeriod === "thisMonth"
                  ? "text-primary-foreground"
                  : "text-muted-foreground"
              }`}
              onClick={() => selectPeriod("thisMonth")}
            >
              This Month
            </Button>
            <Button
              variant={selectedPeriod === "last30Days" ? "default" : "ghost"}
              size="sm"
              className={`h-7 rounded-md px-3 label-md ${
                selectedPeriod === "last30Days"
                  ? "text-primary-foreground"
                  : "text-muted-foreground"
              }`}
              onClick={() => selectPeriod("last30Days")}
            >
              Last 30 Days
            </Button>
            <Button
              variant={selectedPeriod === "yearToDate" ? "default" : "ghost"}
              size="sm"
              className={`h-7 rounded-md px-3 label-md ${
                selectedPeriod === "yearToDate"
                  ? "text-primary-foreground"
                  : "text-muted-foreground"
              }`}
              onClick={() => selectPeriod("yearToDate")}
            >
              Year to Date
            </Button>
          </ButtonGroup>
        </div>
      </div>

      {/* TOP METRIC CARDS */}
      <section className="my-6 grid grid-cols-1 gap-gutter sm:grid-cols-2 lg:grid-cols-4">
        {metricCards.map((metric, index) => {
          let iconContainerClass = ""
          let valueClass = ""

          if (index === 1) {
            // Income
            iconContainerClass =
              "w-7 h-7 rounded-lg bg-success/20 flex items-center justify-center"
            valueClass = "text-success"
          } else if (index === 2) {
            // Expenses
            iconContainerClass =
              "w-7 h-7 rounded-lg bg-destructive/20 flex items-center justify-center"
            valueClass = "text-destructive"
          }

          return (
            <MetricCard
              key={index}
              title={metric.title}
              value={
                isLoadingMetrics || metric.value === undefined
                  ? "..."
                  : formatCurrency(metric.value, currency)
              }
              trend={metric.trend}
              trendValue={metric.trendValue}
              subtitle={metric.subtitle}
              icon={metricIcons[index]}
              iconContainerClass={iconContainerClass}
              valueClass={valueClass}
            />
          )
        })}
      </section>

      {/* MAIN TWO-COLUMN WORKSPACE */}
      <div className="mb-12 grid grid-cols-1 gap-gutter lg:grid-cols-12">
        {/* LEFT COLUMN */}
        <div className="space-y-gutter lg:col-span-7">
          <IncomeExpenseChart
            data={cashFlowSummary.summary}
            period={cashFlowSummary.period}
            weeklyAvg={averageExpense}
            isLoading={isLoadingMetrics}
          />
          <RecentTransactions
            transactions={isLoadingTransactions ? [] : transactions}
          />
        </div>

        {/* RIGHT COLUMN */}
        {
          <div className="space-y-gutter lg:col-span-5">
            <SpendingByCategory categories={categorySpending} />
            <BudgetSnapshot
              snapshot={React.useMemo<BudgetSnapshotType>(() => {
                if (!budgetSummary) {
                  return {
                    spent: 0,
                    limit: 0,
                    alerts: [
                      {
                        title: "50/30/20 Plan",
                        description:
                          "Configure your monthly Needs, Wants, Savings & category limits.",
                        status: "success",
                      },
                    ],
                  }
                }

                const alerts: BudgetSnapshotType["alerts"] = [
                  {
                    title: "Needs",
                    description: `${formatCurrency(budgetSummary.buckets.need.actual, currency)} of ${formatCurrency(budgetSummary.buckets.need.target, currency)}`,
                    status:
                      budgetSummary.buckets.need.status ===
                      BudgetStatus.ON_TRACK
                        ? "success"
                        : "warning",
                  },
                  {
                    title: "Wants",
                    description: `${formatCurrency(budgetSummary.buckets.want.actual, currency)} of ${formatCurrency(budgetSummary.buckets.want.target, currency)}`,
                    status:
                      budgetSummary.buckets.want.status ===
                      BudgetStatus.ON_TRACK
                        ? "success"
                        : "warning",
                  },
                  {
                    title: "Savings",
                    description: `${formatCurrency(budgetSummary.buckets.saving.actual, currency)} of ${formatCurrency(budgetSummary.buckets.saving.target, currency)}`,
                    status:
                      budgetSummary.buckets.saving.status ===
                      BudgetStatus.EXCEEDED
                        ? "warning"
                        : "success",
                  },
                ]

                return {
                  spent: budgetSummary.overall.spent,
                  limit: budgetSummary.overall.limit,
                  alerts,
                }
              }, [budgetSummary, currency])}
            />

            <Card className="gap-0 rounded-lg border border-border bg-muted p-5 shadow-sm ring-0">
              <CardContent className="flex items-center justify-between gap-3 p-0">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-primary">
                    <Download className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="label-md font-semibold text-foreground">
                      Export Tax & Ledger Report
                    </div>
                    <div className="body-sm text-muted-foreground">
                      Download verified CSV / PDF statements
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-lg border-border bg-card px-3 label-md font-medium text-foreground transition-colors hover:bg-secondary"
                >
                  Export
                </Button>
              </CardContent>
            </Card>
          </div>
        }
      </div>
    </div>
  )
}
