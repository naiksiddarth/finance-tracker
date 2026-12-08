import * as React from "react"
import { Plus } from "lucide-react"
import type { CategoryType } from "@finance-tracker/shared/constants/category"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { Button } from "@workspace/ui/components/button"
import { useCreateCategory } from "@/hooks/use-create-category"

interface CreateCategoryDialogProps {
  onSuccess?: () => void
}

export function CreateCategoryDialog({ onSuccess }: CreateCategoryDialogProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [name, setName] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [type, setType] = React.useState<CategoryType>("expense")
  const [error, setError] = React.useState("")

  const createCategoryMutation = useCreateCategory()

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError("")

    if (name.trim().length < 3) {
      setError("Name must be at least 3 characters")
      return
    }

    try {
      await createCategoryMutation.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
        type,
      })
      setIsOpen(false)
      setName("")
      setDescription("")
      setType("expense")
      onSuccess?.()
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to create category"
      setError(errorMessage)
    }
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setName("")
      setDescription("")
      setType("expense")
      setError("")
    }
    setIsOpen(open)
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="gap-1.5"
        onClick={() => setIsOpen(true)}
      >
        <Plus className="size-4" />
        Create Category
      </Button>
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Create Category</DialogTitle>
              <DialogDescription>
                Add a new category to organize your transactions.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g., Groceries"
                  disabled={createCategoryMutation.isPending}
                  required
                  minLength={3}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description (optional)</Label>
                <Input
                  id="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="e.g., Weekly grocery shopping"
                  disabled={createCategoryMutation.isPending}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="type">Type</Label>
                <Select
                  value={type}
                  onValueChange={(value) => setType(value as CategoryType)}
                  disabled={createCategoryMutation.isPending}
                >
                  <SelectTrigger id="type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="expense">Expense</SelectItem>
                    <SelectItem value="income">Income</SelectItem>
                    <SelectItem value="transfer">Transfer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {error && (
                <p className="text-sm text-destructive" role="alert">
                  {error}
                </p>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
                disabled={createCategoryMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createCategoryMutation.isPending}>
                {createCategoryMutation.isPending ? "Creating..." : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
