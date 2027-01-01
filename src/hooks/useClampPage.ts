import { useEffect } from 'react'

/** 주소의 page가 마지막 페이지보다 크면(삭제·필터 변경 뒤 남은 주소 등) 마지막 페이지로 바꾼다. 바꾸는 중이면 true를 돌려준다. */
export function useClampPage(
  page: number,
  totalPages: number,
  setPage: (page: number, options: { replace: boolean }) => void,
) {
  const isClamping = totalPages > 0 && page > totalPages

  useEffect(() => {
    // 기록을 덮어쓰지 않으면 뒤로 가기가 잘못된 page로 돌아가 다시 보정된다.
    if (isClamping) setPage(totalPages, { replace: true })
  }, [isClamping, totalPages, setPage])

  return isClamping
}
