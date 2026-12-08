import * as React from "react"
import { format } from "date-fns"
import { CalendarIcon, Clock, Check, Trash2 } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { apiRequest } from "@/api/client"
import { ApiError } from "@/api/api-error"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { Calendar } from "@workspace/ui/components/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@workspace/ui/components/popover"

import {
  TransactionTypeSelector,
  type TransactionType,
} from "@/components/transactions/TransactionTypeSelector"
import { useAuth } from "@/hooks/use-auth"
import { AccountType } from "@finance-tracker/shared/constants/account"
import { DefaultTransferCategoryNames } from "@finance-tracker/shared/constants/category"
import { CurrencySymbols } from "@finance-tracker/shared/constants/transactions"
import type { Transaction } from "@/types/finance"
import { notifyTransactionsChanged } from "@/lib/transactions"
import { useCategories } from "@/hooks/use-categories"
import { useAccounts } from "@/hooks/use-accounts"
import { useQueryClient } from "@tanstack/react-query"
import { formatCurrency } from "@/lib/currency"

type FieldName = "amount" | "account" | "toAccount" | "category"
type FormErrors = Partial<Record<FieldName, string>> & {
  form?: string
}

interface ValidationIssue {
  path: Array<string | number>
  message: string
}

export interface TransactionFormProps {
  mode: "add" | "edit"
  onClose?: () => void
  transactionId?: string
  transaction?: Transaction
}

export function TransactionForm({
  mode,
  onClose,
  transactionId,
  transaction,
}: TransactionFormProps) {
  const { currency } = useAuth()
  const { data: categories = [], isLoading: isLoadingCategories } =
    useCategories()
  const { data: accounts = [], isLoading: isLoadingAccounts } = useAccounts()
  const queryClient = useQueryClient()
  const [accountId, setAccountId] = React.useState(transaction?.accountId ?? "")
  const [toAccountId, setToAccountId] = React.useState(
    transaction?.toAccountId ?? ""
  )
  const [categoryId, setCategoryId] = React.useState(
    transaction?.categoryId ?? ""
  )
  const [type, setType] = React.useState<TransactionType>(
    transaction?.type === "credit"
      ? "income"
      : transaction?.type === "transfer"
        ? "transfer"
        : "expense"
  )
  const [date, setDate] = React.useState<Date | undefined>(
    transaction ? new Date(transaction.date) : new Date()
  )
  const [time, setTime] = React.useState(() => {
    const transactionDate = transaction && new Date(transaction.date)
    return transactionDate
      ? `${String(transactionDate.getHours()).padStart(2, "0")}:${String(transactionDate.getMinutes()).padStart(2, "0")}`
      : `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`
  })
  const [amount, setAmount] = React.useState(
    transaction ? String(transaction.amount) : ""
  )
  const [loading, setLoading] = React.useState(false)
  const [errors, setErrors] = React.useState<FormErrors>({})
  const amountRef = React.useRef<HTMLInputElement>(null)
  const categoryRef = React.useRef<HTMLButtonElement>(null)
  const accountRef = React.useRef<HTMLButtonElement>(null)
  const toAccountRef = React.useRef<HTMLButtonElement>(null)

  const fromAccount = React.useMemo(
    () => accounts.find((item) => item._id === accountId),
    [accounts, accountId]
  )
  const toAccount = React.useMemo(
    () => accounts.find((item) => item._id === toAccountId),
    [accounts, toAccountId]
  )
  const filteredCategories = React.useMemo(
    () => categories.filter((category) => category.type === type),
    [categories, type]
  )
  const isCardRepayment =
    type === "transfer" &&
    fromAccount !== undefined &&
    toAccount !== undefined &&
    fromAccount.type !== AccountType.CREDIT_CARD &&
    toAccount.type === AccountType.CREDIT_CARD

  const resolvedCategoryId = React.useMemo(() => {
    if (
      categoryId &&
      filteredCategories.some((category) => category._id === categoryId)
    ) {
      return categoryId
    }
    if (type !== "transfer") return categoryId
    const targetName = isCardRepayment
      ? DefaultTransferCategoryNames.REPAYMENT
      : DefaultTransferCategoryNames.TRANSFER
    const match =
      filteredCategories.find(
        (category) => category.name.toLowerCase() === targetName.toLowerCase()
      ) ??
      (isCardRepayment
        ? filteredCategories.find((category) =>
            category.name.toLowerCase().includes("repay")
          )
        : undefined)
    return match?._id ?? filteredCategories[0]?._id ?? ""
  }, [categoryId, filteredCategories, isCardRepayment, type])

  const focusFirstError = (nextErrors: FormErrors) => {
    if (nextErrors.amount) {
      amountRef.current?.focus()
    } else if (nextErrors.account) {
      accountRef.current?.focus()
    } else if (nextErrors.toAccount) {
      toAccountRef.current?.focus()
    } else if (nextErrors.category) {
      categoryRef.current?.focus()
    }
  }

  const validateForm = () => {
    const nextErrors: FormErrors = {}
    const numericAmount = Number(amount)

    if (!amount || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = "Enter an amount greater than zero"
    }

    if (!resolvedCategoryId) {
      nextErrors.category = "Select a category"
    }
    if (!accountId) {
      nextErrors.account = "Select an account"
    }
    if (type === "transfer") {
      if (!toAccountId) {
        nextErrors.toAccount = "Select a destination account"
      } else if (toAccountId === accountId) {
        nextErrors.toAccount = "Destination account must differ from source"
      } else if (
        fromAccount &&
        toAccount &&
        fromAccount.currency !== toAccount.currency
      ) {
        nextErrors.toAccount =
          "Source and destination accounts must use the same currency"
      }
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(nextErrors)
      return false
    }

    return true
  }

  const handleSubmitError = (error: unknown) => {
    const nextErrors: FormErrors = {}

    if (error instanceof ApiError && Array.isArray(error.data)) {
      for (const issue of error.data as ValidationIssue[]) {
        const field = issue.path[0]
        if (
          field === "amount" ||
          field === "account" ||
          field === "toAccount" ||
          field === "category"
        ) {
          nextErrors[field] = issue.message
        }
      }
    }

    if (Object.keys(nextErrors).length === 0) {
      nextErrors.form =
        error instanceof ApiError
          ? error.message
          : "Unable to save the transaction"
    }

    setErrors(nextErrors)
    focusFirstError(nextErrors)
  }

  const combineDateTime = () => {
    if (!date) return new Date().toISOString()
    const [hours, minutes] = time.split(":").map(Number)
    const newDate = new Date(date)
    newDate.setHours(hours || 0, minutes || 0, 0, 0)
    return newDate.toISOString()
  }

  const handleAddTransaction = async () => {
    if (!validateForm()) return
    setLoading(true)
    try {
      await apiRequest("/transaction", {
        method: "POST",
        body: JSON.stringify({
          amount: Number(amount),
          type:
            type === "expense"
              ? "debit"
              : type === "transfer"
                ? "transfer"
                : "credit",
          date: combineDateTime(),
          category: resolvedCategoryId,
          account: accountId,
          ...(type === "transfer" ? { toAccount: toAccountId } : {}),
        }),
      })
      notifyTransactionsChanged()
      await queryClient.invalidateQueries({ queryKey: ["accounts"] })
      onClose?.()
    } catch (error) {
      handleSubmitError(error)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveAndAddAnother = async () => {
    if (!validateForm()) return
    setLoading(true)
    try {
      await apiRequest("/transaction", {
        method: "POST",
        body: JSON.stringify({
          amount: Number(amount),
          type:
            type === "expense"
              ? "debit"
              : type === "transfer"
                ? "transfer"
                : "credit",
          date: combineDateTime(),
          category: resolvedCategoryId,
          account: accountId,
          ...(type === "transfer" ? { toAccount: toAccountId } : {}),
        }),
      })
      notifyTransactionsChanged()
      await queryClient.invalidateQueries({ queryKey: ["accounts"] })
      setAmount("")
      setDate(new Date())
    } catch (error) {
      handleSubmitError(error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateTransaction = async () => {
    if (!transactionId || !validateForm()) return
    setLoading(true)
    try {
      await apiRequest("/transaction", {
        method: "PUT",
        body: JSON.stringify({
          _id: transactionId,
          amount: Number(amount),
          date: combineDateTime(),
          category: resolvedCategoryId,
          account: accountId,
          ...(type === "transfer" ? { toAccount: toAccountId } : {}),
        }),
      })
      notifyTransactionsChanged()
      await queryClient.invalidateQueries({ queryKey: ["accounts"] })
      onClose?.()
    } catch (error) {
      handleSubmitError(error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteTransaction = async () => {
    if (!transactionId) return
    setLoading(true)
    try {
      await apiRequest("/transaction", {
        method: "DELETE",
        body: JSON.stringify({
          _id: transactionId,
        }),
      })
      notifyTransactionsChanged()
      onClose?.()
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6 py-2">
      <div className="flex items-center gap-2">
        <h2 className="text-xl font-bold">
          {mode === "add" ? "Add Transaction" : "Edit Transaction"}
        </h2>
      </div>

      <p className="-mt-4 text-sm text-muted-foreground">
        {mode === "add"
          ? "Record a debit outflow or incoming credit to your ledger."
          : "Modify verified entries or reconcile discrepancies."}
      </p>

      {/* Transaction Type */}
      <div className="space-y-3">
        <Label className="text-sm font-medium">Transaction Type</Label>
        <TransactionTypeSelector
          value={type}
          disabled={mode === "edit"}
          onChange={(nextType) => {
            setType(nextType)
            setCategoryId("")
            setErrors((current) => ({
              ...current,
              category: undefined,
              toAccount: undefined,
            }))
          }}
        />
      </div>

      {/* Amount */}
      <div className="space-y-3">
        <div className="flex items-end justify-between">
          <Label className="text-sm font-medium">Amount</Label>
          {mode === "edit" ? (
            <div className="flex items-center gap-1 text-xs text-success">
              <Check className="h-3 w-3" />
              <span>Imported via Bank Sync</span>
            </div>
          ) : (
            <span className="font-mono text-xs text-muted-foreground">
              {currency} ({CurrencySymbols[currency]})
            </span>
          )}
        </div>
        <div className="relative">
          <span className="absolute top-1/2 left-3 -translate-y-1/2 text-lg font-medium text-muted-foreground">
            {CurrencySymbols[currency]}
          </span>
          <Input
            ref={amountRef}
            type="number"
            className={cn(
              "h-12 pl-7 font-mono text-lg font-medium",
              errors.amount && "border-destructive"
            )}
            aria-invalid={Boolean(errors.amount)}
            placeholder="0.00"
            value={amount}
            onChange={(e) => {
              setAmount(Number(e.target.value) >= 0 ? e.target.value : "")
              setErrors((current) => ({ ...current, amount: undefined }))
            }}
          />
        </div>
        {errors.amount && (
          <p className="text-sm text-destructive">{errors.amount}</p>
        )}
      </div>

      {/* Description / Merchant */}
      {/* <div className="space-y-3">
        <Label className="text-sm font-medium">Description / Merchant</Label>
        <div className="relative">
          <Input
            placeholder={
              mode === "add" ? "e.g. Trader Joe's, Monthly MetroPass" : ""
            }
            defaultValue={mode === "edit" ? "Whole Foods Market" : ""}
          />
          {mode === "edit" && (
            <Check className="absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-success" />
          )}
        </div>
      </div> */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Label className="text-sm font-medium">
            {type === "transfer" ? "From Account" : "Account"}
          </Label>
          <Select
            value={accountId}
            onValueChange={(value) => {
              if (value) {
                setAccountId(value)
                if (type === "transfer") {
                  setCategoryId("")
                }
                setErrors((current) => ({
                  ...current,
                  account: undefined,
                  toAccount: undefined,
                }))
              }
            }}
          >
            <SelectTrigger
              ref={accountRef}
              className={cn(errors.account && "border-destructive")}
              aria-invalid={Boolean(errors.account)}
            >
              <SelectValue
                placeholder={
                  isLoadingAccounts
                    ? "Loading accounts..."
                    : "Select account..."
                }
              >
                {(value) => {
                  const account = accounts.find((item) => item._id === value)
                  return account
                    ? `${account.name} (${formatCurrency(account.balance, currency)})`
                    : "Select account..."
                }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {accounts.map((account) => (
                <SelectItem key={account._id} value={account._id}>
                  {account.name} ({formatCurrency(account.balance, currency)})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.account && (
            <p className="text-sm text-destructive">{errors.account}</p>
          )}
        </div>

        {type === "transfer" && (
          <div className="space-y-3">
            <Label className="text-sm font-medium">To Account</Label>
            <Select
              value={toAccountId}
              onValueChange={(value) => {
                if (value) {
                  setToAccountId(value)
                  setCategoryId("")
                  setErrors((current) => ({ ...current, toAccount: undefined }))
                }
              }}
            >
              <SelectTrigger
                ref={toAccountRef}
                className={cn(errors.toAccount && "border-destructive")}
                aria-invalid={Boolean(errors.toAccount)}
              >
                <SelectValue
                  placeholder={
                    isLoadingAccounts
                      ? "Loading accounts..."
                      : "Select destination account..."
                  }
                >
                  {(value) => {
                    const account = accounts.find((item) => item._id === value)
                    return account
                      ? `${account.name} (${formatCurrency(account.balance, currency)})`
                      : "Select destination account..."
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {accounts
                  .filter((account) => account._id !== accountId)
                  .map((account) => (
                    <SelectItem key={account._id} value={account._id}>
                      {account.name} (
                      {formatCurrency(account.balance, currency)})
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            {errors.toAccount && (
              <p className="text-sm text-destructive">{errors.toAccount}</p>
            )}
          </div>
        )}

        <div className="space-y-3">
          <Label className="text-sm font-medium">Category</Label>
          <Select
            value={resolvedCategoryId}
            onValueChange={(value) => {
              if (value) {
                setCategoryId(value)
                setErrors((current) => ({ ...current, category: undefined }))
              }
            }}
          >
            <SelectTrigger
              ref={categoryRef}
              className={cn(errors.category && "border-destructive")}
              aria-invalid={Boolean(errors.category)}
            >
              <SelectValue
                placeholder={
                  isLoadingCategories
                    ? "Loading categories..."
                    : "Select category..."
                }
              >
                {(value) =>
                  categories.find((category) => category._id === value)?.name ??
                  "Select category..."
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {filteredCategories.map((category) => (
                <SelectItem key={category._id} value={category._id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {!isLoadingCategories && filteredCategories.length === 0 && (
            <p className="text-xs text-muted-foreground">
              No categories are available yet.
            </p>
          )}
          {errors.category && (
            <p className="text-sm text-destructive">{errors.category}</p>
          )}
        </div>
      </div>
      {errors.form && (
        <p role="alert" className="text-sm text-destructive">
          {errors.form}
        </p>
      )}
      {/* Date and Time Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Label className="text-sm font-medium">Date</Label>
          <Popover>
            <PopoverTrigger
              className={cn(
                "flex h-8 w-full items-center justify-between rounded-lg border border-input bg-transparent px-2.5 text-left text-sm font-normal transition-colors outline-none hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                !date && "text-muted-foreground"
              )}
            >
              {date ? format(date, "MM/dd/yyyy") : <span>Pick a date</span>}
              <CalendarIcon className="h-4 w-4 text-muted-foreground opacity-50" />
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar mode="single" selected={date} onSelect={setDate} />
            </PopoverContent>
          </Popover>
        </div>
        <div className="space-y-3">
          <Label className="text-sm font-medium">Time</Label>
          <div className="relative">
            <Input
              type="time"
              className="w-full text-left font-normal uppercase"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
            <Clock className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground opacity-50" />
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="hidden space-y-3">
        <div className="flex items-end justify-between">
          <Label className="text-sm font-medium">
            {mode === "add" ? "Notes (Optional)" : "Notes & Tags"}
          </Label>
          {mode === "add" ? (
            <span className="text-xs text-muted-foreground">
              Tax receipt / memo
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">
              Last updated today
            </span>
          )}
        </div>
        <Textarea
          placeholder={
            mode === "add"
              ? "Add specific details, reimbursement tags, or reference codes..."
              : ""
          }
          defaultValue={
            mode === "edit"
              ? "Weekly organic grocery run; includes items for team dinner gathering. Tag: #FamilyExpense"
              : ""
          }
          className="min-h-20 resize-none"
        />
      </div>

      {/* Footer */}
      <div className="mt-4 flex flex-col-reverse gap-4 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        {mode === "add" ? (
          <>
            <Button
              variant="outline"
              onClick={handleSaveAndAddAnother}
              className="border-border"
              disabled={loading}
            >
              Save & Add Another
            </Button>
            <div className="flex w-full gap-2 sm:w-auto">
              <Button
                variant="ghost"
                className="flex-1 sm:flex-none"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 sm:flex-none"
                onClick={handleAddTransaction}
                disabled={loading}
              >
                <Check className="mr-2 h-4 w-4" /> Save Transaction
              </Button>
            </div>
          </>
        ) : (
          <>
            <Button
              variant="outline"
              className="border-destructive/20 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={handleDeleteTransaction}
              disabled={loading}
            >
              <Trash2 className="mr-2 h-4 w-4" /> Delete Transaction
            </Button>
            <div className="flex w-full gap-2 sm:w-auto">
              <Button
                variant="ghost"
                className="flex-1 sm:flex-none"
                onClick={onClose}
                disabled={loading}
              >
                Discard Changes
              </Button>
              <Button
                className="flex-1 sm:flex-none"
                onClick={handleUpdateTransaction}
                disabled={loading}
              >
                <Check className="mr-2 h-4 w-4" /> Update Transaction
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
