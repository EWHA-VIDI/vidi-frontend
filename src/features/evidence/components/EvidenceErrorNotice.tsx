import { Button } from '@/components/ui/Button'

type EvidenceErrorNoticeProps = {
  isFetching: boolean
  onRetry: () => void
}

export function EvidenceErrorNotice({ isFetching, onRetry }: EvidenceErrorNoticeProps) {
  return (
    <div role="alert" className="flex flex-col items-center gap-2 py-30 text-center">
      <p className="text-body font-semibold text-ink-900">증거를 불러오지 못했습니다</p>
      <p className="text-caption text-ink-500">
        증거가 없다는 뜻이 아닙니다. 현재 군집을 다시 조회하거나 후보 상세로 돌아가세요.
      </p>
      <Button variant="secondary" className="w-35" disabled={isFetching} onClick={onRetry}>
        다시 조회
      </Button>
    </div>
  )
}
