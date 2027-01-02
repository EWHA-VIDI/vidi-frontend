import type { ReactNode } from 'react'

type EmptyStateProps = {
  title: string
  description?: string
  action?: ReactNode
  /** 조회 실패처럼 바로 읽어 줘야 하는 안내면 true */
  isAlert?: boolean
}

/** 목록이 비었거나 불러오지 못했을 때 목록 자리에 보여 주는 안내 */
export function EmptyState({ title, description, action, isAlert }: EmptyStateProps) {
  return (
    <div
      role={isAlert ? 'alert' : 'status'}
      className="flex flex-col items-center gap-1.5 py-40 text-center"
    >
      <p className="text-section leading-[27px] font-semibold text-ink-900">{title}</p>
      {description ? (
        <p className="text-caption leading-[21px] text-ink-500">{description}</p>
      ) : null}
      {action ? <div>{action}</div> : null}
    </div>
  )
}
