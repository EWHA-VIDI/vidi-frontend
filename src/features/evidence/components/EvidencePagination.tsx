import { Pagination } from '@/components/ui/Pagination'

type EvidencePaginationProps = {
  page: number
  hasNext: boolean
  onChange: (page: number) => void
}

/** 증거 API는 전체 건수를 주지 않으므로 다음 페이지가 있는 만큼만 번호를 보여 준다. */
export function EvidencePagination({ page, hasNext, onChange }: EvidencePaginationProps) {
  return <Pagination page={page} totalPages={hasNext ? page + 1 : page} onChange={onChange} />
}
