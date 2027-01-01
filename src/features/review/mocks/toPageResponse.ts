import type { PageResponse } from '@/types/api'

/** 목 데이터를 BE 목록 응답(`PageResponse`, page는 0부터)과 같은 모양으로 자른다. */
export function toPageResponse<T>(
  items: readonly T[],
  page: number,
  size: number,
): PageResponse<T> {
  const totalPages = Math.ceil(items.length / size)
  return {
    content: items.slice(page * size, (page + 1) * size),
    page,
    size,
    totalElements: items.length,
    totalPages,
    hasNext: page + 1 < totalPages,
  }
}
