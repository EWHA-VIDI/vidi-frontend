import { ChevronLeft, ChevronRight } from 'lucide-react'

import { cn } from '@/lib/cn'

type PaginationProps = {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

const PAGE_GROUP_SIZE = 5

const PAGE_BUTTON_CLASS =
  'flex size-8 items-center justify-center rounded-lg text-caption text-ink-500 hover:bg-subtle focus-visible:outline-2 focus-visible:outline-primary-600 disabled:pointer-events-none disabled:opacity-40'

/** page는 1부터 센다. 번호는 1~5, 6~10처럼 5개씩 묶어 보여 준다. */
export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages < 1) return null

  const firstPage = Math.floor((page - 1) / PAGE_GROUP_SIZE) * PAGE_GROUP_SIZE + 1
  const pages = Array.from(
    { length: Math.min(PAGE_GROUP_SIZE, totalPages - firstPage + 1) },
    (_, index) => firstPage + index,
  )

  return (
    <nav aria-label="페이지" className="flex justify-center gap-1 pt-2">
      <button
        type="button"
        aria-label="이전 페이지"
        className={PAGE_BUTTON_CLASS}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft aria-hidden className="size-3.5" />
      </button>
      {pages.map((item) => (
        <button
          key={item}
          type="button"
          aria-current={item === page ? 'page' : undefined}
          className={cn(
            PAGE_BUTTON_CLASS,
            item === page && 'bg-canvas font-semibold text-ink-900 hover:bg-canvas',
          )}
          onClick={() => {
            if (item !== page) onChange(item)
          }}
        >
          {item}
        </button>
      ))}
      <button
        type="button"
        aria-label="다음 페이지"
        className={PAGE_BUTTON_CLASS}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRight aria-hidden className="size-3.5" />
      </button>
    </nav>
  )
}
