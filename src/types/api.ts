// 본문이 있는 성공 응답의 공통 형식
export type ApiResponse<T> = {
  success: true
  data: T
}

export type ApiError = {
  code: string
  message: string
  traceId: string
}

export type PageResponse<T> = {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  hasNext: boolean
}
