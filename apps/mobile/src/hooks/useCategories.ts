import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { CategoryType } from "@finance-tracker/shared/constants/category"
import { apiRequest } from "@/api/client"
import type { ApiEnvelope, Category } from "@/types/api"

interface CategoriesPayload {
  defaultCategories: Category[]
  userDefinedCategories: Category[]
}

export interface CreateCategoryInput {
  name: string
  description?: string
  type: CategoryType
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await apiRequest<ApiEnvelope<CategoriesPayload>>("/category")
      return [...res.data.defaultCategories, ...res.data.userDefinedCategories]
    },
  })
}

export function useCreateCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreateCategoryInput) => {
      const res = await apiRequest<ApiEnvelope<Category>>("/category", {
        method: "POST",
        body: JSON.stringify(input),
      })
      return res.data
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["categories"] })
    },
  })
}
