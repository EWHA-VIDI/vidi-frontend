import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

type EvidenceTableProps = {
  columns: readonly { label: string; className?: string }[]
  children: ReactNode
}

/** 표 보기의 댓글·계정 표가 함께 쓰는 테두리와 열 제목 */
export function EvidenceTable({ columns, children }: EvidenceTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <table className="w-full table-fixed border-collapse text-left text-body-s leading-[1.4] text-ink-900">
        <thead>
          <tr className="h-12.5 bg-canvas text-caption text-ink-700">
            {columns.map((column) => (
              <th
                key={column.label}
                scope="col"
                className={cn('font-medium first:pl-5.5', column.className)}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}
