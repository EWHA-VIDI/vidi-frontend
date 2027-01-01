import { useNavigate, useParams } from 'react-router-dom'

import { EmptyState } from '@/components/feedback/EmptyState'
import { Button } from '@/components/ui/Button'
import { InvestigationCandidateDetailContent } from '@/features/investigation/components/InvestigationCandidateDetailContent'
import { useCandidateListPath } from '@/features/investigation/hooks/useCandidateListPath'
import { useInvestigationCandidate } from '@/features/investigation/hooks/useInvestigationCandidate'

export function InvestigatorCandidateDetailPage() {
  const navigate = useNavigate()
  const listPath = useCandidateListPath()
  const candidateId = Number(useParams().candidateId)
  // 숫자가 아닌 주소는 서버에 묻지 않고 없는 후보로 안내한다.
  const isValidId = Number.isSafeInteger(candidateId) && candidateId > 0
  const { data, error, isFetching, refetch } = useInvestigationCandidate(candidateId, {
    enabled: isValidId,
  })

  if (data) {
    // 같은 제품의 다른 군집으로 옮기면 작성하던 입력이 넘어가지 않게 후보마다 새로 만든다.
    return (
      <InvestigationCandidateDetailContent
        key={data.candidateId}
        candidate={data}
        listPath={listPath}
      />
    )
  }

  if (!isValidId || error?.data?.code === 'NOT_FOUND') {
    return (
      <EmptyState
        isAlert
        title="조사 후보를 찾을 수 없습니다"
        description="없는 후보이거나 조사관에게 전달되지 않은 후보입니다."
        action={
          <Button variant="secondary" onClick={() => void navigate(listPath)}>
            조사 후보 목록으로
          </Button>
        }
      />
    )
  }

  if (error) {
    return (
      <EmptyState
        isAlert
        title="조사 후보를 불러오지 못했습니다"
        description={error.message}
        action={
          <Button
            variant="secondary"
            className="w-35"
            disabled={isFetching}
            onClick={() => void refetch()}
          >
            다시 시도
          </Button>
        }
      />
    )
  }

  return <EmptyState title="조사 후보를 불러오는 중입니다" />
}
