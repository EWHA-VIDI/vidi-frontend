import { Lock } from 'lucide-react'

/** 증거 화면 머리말에 두는 열람 보호 안내 */
export function EvidenceNotice() {
  return (
    <p className="flex items-center gap-1.5 text-caption text-ink-500">
      <Lock aria-hidden className="size-4 shrink-0" />
      열람 기록이 남습니다. 인쇄, 복사, 외부 반출은 금지됩니다.
    </p>
  )
}
