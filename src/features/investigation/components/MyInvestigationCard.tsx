import { CircleCheck } from 'lucide-react'

import { INVESTIGATION_RESULT_LABEL } from '@/features/investigation/constants/investigationResult'
import type { MyInvestigation } from '@/features/investigation/types/investigation'
import { formatKoreanDateTime } from '@/lib/date'

type MyInvestigationCardProps = {
  investigation: MyInvestigation | null
}

// TODO(VIDI-132): 저장 전에는 입력 폼(I2), 저장한 뒤에는 판단 근거와 수정 버튼(I2-1)을 이 카드에 넣는다.
export function MyInvestigationCard({ investigation }: MyInvestigationCardProps) {
  return (
    <section
      aria-labelledby="my-investigation-title"
      className="flex flex-col gap-3 rounded-2xl border border-line bg-surface px-5.5 pt-5 pb-5.5"
    >
      <h2 id="my-investigation-title" className="text-body font-semibold text-ink-900">
        조사 결과
      </h2>
      {investigation ? (
        <>
          <div className="flex items-center gap-2.5 rounded-xl bg-canvas px-4 py-3.5">
            <CircleCheck aria-hidden className="size-5.5 shrink-0 fill-brand text-canvas" />
            <dl className="flex flex-col gap-0.5 text-body">
              <dt className="font-medium text-ink-700">판단 결과</dt>
              <dd className="font-semibold text-ink-900">
                {INVESTIGATION_RESULT_LABEL[investigation.result]}
              </dd>
            </dl>
          </div>
          <p className="border-t border-line pt-3 text-body text-ink-500">
            저장 {formatKoreanDateTime(investigation.savedAt)}
          </p>
        </>
      ) : (
        <p className="text-body text-ink-500">아직 저장한 조사 결과가 없습니다.</p>
      )}
    </section>
  )
}
