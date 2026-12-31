import { useEffect } from 'react'

/** 주소의 page가 마지막 페이지보다 크면(삭제·필터 변경 뒤 남은 주소 등) 마지막 페이지로 바꾼다. */
export function useClampPage(
  page: number,
  totalPages: number,
  setPage: (page: number, options: { replace: boolean }) => void,
) {
  useEffect(() => {
    // 기록을 덮어쓰지 않으면 뒤로 가기가 잘못된 page로 돌아가 다시 보정된다.
    if (totalPages > 0 && page > totalPages) setPage(totalPages, { replace: true })
  }, [page, totalPages, setPage])
}
