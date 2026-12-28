import { useEffect } from 'react'

/** 주소의 page가 마지막 페이지보다 크면(삭제·필터 변경 뒤 남은 주소 등) 마지막 페이지로 바꾼다. */
export function useClampPage(page: number, totalPages: number, setPage: (page: number) => void) {
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) setPage(totalPages)
  }, [page, totalPages, setPage])
}
