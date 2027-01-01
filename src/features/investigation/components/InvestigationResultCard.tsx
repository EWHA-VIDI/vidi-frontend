import { useState } from 'react'

import { InvestigationResultForm } from '@/features/investigation/components/InvestigationResultForm'
import { SavedInvestigation } from '@/features/investigation/components/SavedInvestigation'
import type { MyInvestigation } from '@/features/investigation/types/investigation'
import { useInvestigationDraftStore } from '@/stores/investigationDraftStore'

type InvestigationResultCardProps = {
  candidateId: number
  /** 본인이 저장한 결과. 저장 전이면 null */
  investigation: MyInvestigation | null
}

/** 저장 전에는 입력 폼(I2), 저장한 뒤에는 결과와 수정 버튼(I2-1)을 보여 준다. */
export function InvestigationResultCard({
  candidateId,
  investigation,
}: InvestigationResultCardProps) {
  // 수정한 내용을 저장하지 못하고 나갔다가 돌아오면 바로 이어서 쓰게 한다.
  const [isEditing, setIsEditing] = useState(
    () => useInvestigationDraftStore.getState().drafts[candidateId] !== undefined,
  )

  return (
    <section
      aria-labelledby="my-investigation-title"
      className="flex flex-col gap-3 rounded-card border border-line bg-surface px-5.5 pt-5 pb-5.5"
    >
      {investigation && !isEditing ? (
        <SavedInvestigation
          titleId="my-investigation-title"
          investigation={investigation}
          onEdit={() => setIsEditing(true)}
        />
      ) : (
        <InvestigationResultForm
          titleId="my-investigation-title"
          candidateId={candidateId}
          saved={investigation}
          onClose={() => setIsEditing(false)}
        />
      )}
    </section>
  )
}
