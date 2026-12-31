import { useNavigate, useParams } from 'react-router-dom'

import { RelationGraph } from '@/components/candidate/RelationGraph'
import { EmptyState } from '@/components/feedback/EmptyState'
import { CandidateDetailHeader } from '@/features/review/components/CandidateDetailHeader'
import { CandidateFeedbackCard } from '@/features/review/components/CandidateFeedbackCard'
import { ReviewDecisionCard } from '@/features/review/components/ReviewDecisionCard'
import { ReviewMemoCard } from '@/features/review/components/ReviewMemoCard'
import { SignalScoreCard } from '@/features/review/components/SignalScoreCard'
import { useBackToList } from '@/features/review/hooks/useBackToList'
import { useCandidateDetail } from '@/features/review/hooks/useCandidateDetail'
import { useSubmitReview } from '@/features/review/hooks/useSubmitReview'

export function AdminCandidateDetailPage() {
  const navigate = useNavigate()
  const candidateId = Number(useParams().candidateId)
  const { candidate } = useCandidateDetail(candidateId)
  const submitReview = useSubmitReview()
  const back = useBackToList()

  if (!candidate) {
    return <EmptyState isAlert title="후보를 찾을 수 없습니다" />
  }

  async function handleSubmit(decision: 'FORWARD' | 'EXCLUDE', comment: string) {
    await submitReview({ candidateId, decision, comment })
    await navigate(back.to)
  }

  return (
    <div className="-mx-2 flex flex-col gap-7 pt-[11px]">
      <CandidateDetailHeader candidate={candidate} back={back} />
      <div className="flex flex-col gap-10 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <section className="flex flex-col gap-3">
            <h2 className="text-section font-semibold text-ink-900">관계 그래프</h2>
            <RelationGraph
              score={candidate.score}
              videos={candidate.videos}
              moreVideoCount={candidate.moreVideoCount}
            />
          </section>
          {candidate.reviewStatus === 'FORWARDED' ? (
            <CandidateFeedbackCard candidateId={candidate.id} feedbacks={candidate.feedbacks} />
          ) : null}
        </div>
        <div className="flex shrink-0 flex-col gap-4 xl:w-112">
          <SignalScoreCard signals={candidate.signals} />
          {candidate.review ? (
            <ReviewMemoCard {...candidate.review} />
          ) : (
            <ReviewDecisionCard
              key={candidate.id}
              candidateLabel={`${candidate.productName} 군집 #${candidate.clusterNo}`}
              onSubmit={handleSubmit}
            />
          )}
        </div>
      </div>
    </div>
  )
}
