import { CircleCheck } from 'lucide-react'

import { INVESTIGATION_RESULT_LABEL } from '@/features/investigation/constants/investigationResult'
import type { MyInvestigation } from '@/features/investigation/types/investigation'
import { formatKoreanDateTime } from '@/lib/date'

type SavedInvestigationProps = {
  titleId: string
  investigation: MyInvestigation
  onEdit: () => void
}

export function SavedInvestigation({ titleId, investigation, onEdit }: SavedInvestigationProps) {
  return (
    <>
      <div className="flex items-center justify-between">
        <h2 id={titleId} className="text-body font-semibold text-ink-900">
          조사 결과
        </h2>
        <button
          type="button"
          className="text-body font-medium text-brand hover:underline focus-visible:outline-2 focus-visible:outline-primary-600"
          onClick={onEdit}
        >
          수정
        </button>
      </div>
      <div className="flex items-center gap-2.5 rounded-xl bg-canvas px-4 py-3.5">
        <CircleCheck aria-hidden className="size-5.5 shrink-0 fill-brand text-canvas" />
        <dl className="flex flex-col gap-0.5 text-body">
          <dt className="font-medium text-ink-700">판단 결과</dt>
          <dd className="font-semibold text-ink-900">
            {INVESTIGATION_RESULT_LABEL[investigation.result]}
          </dd>
        </dl>
      </div>
      <h3 className="text-body font-medium text-ink-500">판단 근거</h3>
      <p className="text-body leading-[1.6] wrap-anywhere whitespace-pre-wrap text-ink-700">
        {investigation.reason}
      </p>
      <p className="border-t border-line pt-3 text-body text-ink-500">
        저장 {formatKoreanDateTime(investigation.savedAt)}
      </p>
    </>
  )
}
