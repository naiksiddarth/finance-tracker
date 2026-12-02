import {
  ERROR_CODES,
  ERROR_MESSAGES,
  type ErrorCode,
} from "@finance-tracker/shared/constants/errorCodes"

export interface ValidationIssue {
  path: Array<string | number>
  code?: string
  message?: string
}

export class ApiError extends Error {
  statusCode: number
  code: ErrorCode
  data: unknown

  constructor(
    statusCode: number,
    code: ErrorCode,
    message: string,
    data: unknown = null
  ) {
    super(message || ERROR_MESSAGES[code] || "Request failed")
    this.name = "ApiError"
    this.statusCode = statusCode
    this.code = code
    this.data = data
  }

  getFriendlyMessage(): string {
    if (Array.isArray(this.data) && this.data.length > 0) {
      const firstIssue = this.data[0] as ValidationIssue
      if (firstIssue?.message) {
        return firstIssue.message
      }
    }
    if (this.code && this.code in ERROR_MESSAGES) {
      return ERROR_MESSAGES[this.code]
    }
    return this.message || ERROR_MESSAGES[ERROR_CODES.UNKNOWN_ERROR]
  }
}
