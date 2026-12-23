export type ApiFieldError = {
  field: string
  reason: string
}

export type ApiError = {
  code: string
  message: string
  errors?: ApiFieldError[]
  traceId: string | null
}

export type PageResponse<T> = {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  hasNext: boolean
}
