import type { ReactNode } from 'react'

type EvidenceMessageProps = {
  children: ReactNode
}

/** 불러오는 중이거나 보여 줄 증거가 없을 때 탭 안에 두는 안내 */
export function EvidenceMessage({ children }: EvidenceMessageProps) {
  return (
    <p role="status" className="py-30 text-center text-body text-ink-500">
      {children}
    </p>
  )
}
