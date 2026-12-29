import { INVESTIGATION_RESULT_LABEL } from '@/features/investigation/constants/investigationResult'
import type { MyInvestigation } from '@/features/investigation/types/investigation'
import { formatKoreanDateTime } from '@/lib/date'

type MyInvestigationCardProps = {
  investigation: MyInvestigation | null
}

// TODO(VIDI-132): 이 자리에 판단 결과·근거 입력 폼과 피드백 보내기를 넣는다.
export function MyInvestigationCard({ investigation }: MyInvestigationCardProps) {
  return (
    <section
      aria-labelledby="my-investigation-title"
      className="flex flex-col gap-3 rounded-2xl border border-line bg-surface px-5.5 pt-5 pb-5.5"
    >
      <h2 id="my-investigation-title" className="text-body font-semibold text-ink-900">
        내 조사 결과
      </h2>
      {investigation ? (
        <dl className="flex flex-wrap gap-x-6 gap-y-1 text-body">
          <div className="flex gap-1.5">
            <dt className="text-ink-500">판단 결과</dt>
            <dd className="font-semibold text-ink-900">
              {INVESTIGATION_RESULT_LABEL[investigation.result]}
            </dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-ink-500">저장</dt>
            <dd className="font-medium text-ink-900">
              {formatKoreanDateTime(investigation.savedAt)}
            </dd>
          </div>
        </dl>
      ) : (
        <p className="text-body text-ink-500">아직 저장한 조사 결과가 없습니다.</p>
      )}
    </section>
  )
}
