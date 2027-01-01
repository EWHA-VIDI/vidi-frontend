import { RelationGraph } from '@/components/candidate/RelationGraph'
import { AdminMemoCard } from '@/features/investigation/components/AdminMemoCard'
import { InvestigationCandidateHeader } from '@/features/investigation/components/InvestigationCandidateHeader'
import { InvestigationResultCard } from '@/features/investigation/components/InvestigationResultCard'
import { SendFeedbackCard } from '@/features/investigation/components/SendFeedbackCard'
import { SignalEvidenceCard } from '@/features/investigation/components/SignalEvidenceCard'
import type { InvestigationCandidateDetail } from '@/features/investigation/types/investigation'

type InvestigationCandidateDetailContentProps = {
  candidate: InvestigationCandidateDetail
  /** 돌아갈 목록 주소(탭·페이지 포함) */
  listPath: string
}

export function InvestigationCandidateDetailContent({
  candidate,
  listPath,
}: InvestigationCandidateDetailContentProps) {
  return (
    <div className="flex flex-col gap-7">
      <InvestigationCandidateHeader candidate={candidate} listPath={listPath} />
      <div className="flex flex-col gap-10 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <section className="flex flex-col gap-3">
            <h2 className="text-section font-semibold text-ink-900">관계 그래프</h2>
            <RelationGraph
              score={candidate.score}
              videos={candidate.graph.videos}
              moreVideoCount={candidate.graph.moreVideoCount}
            />
          </section>
          <SendFeedbackCard candidateId={candidate.candidateId} />
        </div>
        <div className="flex shrink-0 flex-col gap-4 xl:w-112">
          <AdminMemoCard memo={candidate.adminMemo} />
          {/* 피그마 I2-1처럼 결과를 저장한 뒤에는 조사 결과가 돋보이게 테두리를 뺀다. */}
          <SignalEvidenceCard
            signals={candidate.signals}
            hasBorder={candidate.investigation === null}
          />
          <InvestigationResultCard
            candidateId={candidate.candidateId}
            investigation={candidate.investigation}
          />
        </div>
      </div>
    </div>
  )
}
