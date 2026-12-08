import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { CategoryType } from "@finance-tracker/shared/constants/category"
import { apiRequest } from "@/api/client"
import type { Category } from "@/types/category"

interface CreateCategoryInput {
  name: string
  description?: string
  type: CategoryType
}

interface CreateCategoryResponse {
  data: Category
  message: string
  success: boolean
}

export function useCreateCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreateCategoryInput) => {
      const response = await apiRequest<CreateCategoryResponse>("/category", {
        method: "POST",
        body: JSON.stringify(input),
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] })
    },
  })
}
