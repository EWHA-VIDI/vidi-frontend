import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import { ProtectedEvidence } from '@/components/evidence/ProtectedEvidence'
import { EmptyState } from '@/components/feedback/EmptyState'
import { Button } from '@/components/ui/Button'
import { AccountEvidencePanel } from '@/features/evidence/components/AccountEvidencePanel'
import { CommentEvidencePanel } from '@/features/evidence/components/CommentEvidencePanel'
import { EvidenceErrorNotice } from '@/features/evidence/components/EvidenceErrorNotice'
import { EvidenceHeader } from '@/features/evidence/components/EvidenceHeader'
import { EvidenceMessage } from '@/features/evidence/components/EvidenceMessage'
import { EvidenceTabs } from '@/features/evidence/components/EvidenceTabs'
import { RelatedLawPanel } from '@/features/evidence/components/RelatedLawPanel'
import { TimelineEvidencePanel } from '@/features/evidence/components/TimelineEvidencePanel'
import {
  ACCOUNT_EVIDENCE_PAGE_SIZE,
  COMMENT_EVIDENCE_PAGE_SIZE,
} from '@/features/evidence/constants/evidence'
import { useAccountEvidence } from '@/features/evidence/hooks/useAccountEvidence'
import { useCommentEvidence } from '@/features/evidence/hooks/useCommentEvidence'
import { useEvidenceSearchParams } from '@/features/evidence/hooks/useEvidenceSearchParams'
import { useRelatedLaws } from '@/features/evidence/hooks/useRelatedLaws'
import { useTimelineEvidence } from '@/features/evidence/hooks/useTimelineEvidence'
import { useCandidateListPath } from '@/features/investigation/hooks/useCandidateListPath'
import { useInvestigationCandidate } from '@/features/investigation/hooks/useInvestigationCandidate'
import { cn } from '@/lib/cn'

export function InvestigatorCandidateEvidencePage() {
  const navigate = useNavigate()
  const listPath = useCandidateListPath()
  const candidateId = Number(useParams().candidateId)
  // 숫자가 아닌 주소는 서버에 묻지 않고 없는 후보로 안내한다.
  const isValidId = Number.isSafeInteger(candidateId) && candidateId > 0
  const { tab, page, setTab, setPage } = useEvidenceSearchParams()

  // 증거 조회에 실패해도 머리말에 제품 이름을 보여 주려고 후보를 따로 조회한다. 상세에서 왔으면 캐시를 쓴다.
  const candidate = useInvestigationCandidate(candidateId, { enabled: isValidId })
  const comments = useCommentEvidence(candidateId, {
    page,
    size: COMMENT_EVIDENCE_PAGE_SIZE,
    enabled: isValidId && tab === 'COMMENTS',
  })
  const timeline = useTimelineEvidence(candidateId, { enabled: isValidId && tab === 'TIMELINE' })
  const accounts = useAccountEvidence(candidateId, {
    page,
    size: ACCOUNT_EVIDENCE_PAGE_SIZE,
    enabled: isValidId && tab === 'ACCOUNTS',
  })
  const laws = useRelatedLaws(candidateId, { enabled: isValidId })
  const [pickedLawType, setPickedLawType] = useState<string>()
  const lawMatches = laws.data?.matches ?? []
  // 댓글에서 표현을 고르기 전에는 가장 많이 나온 유형을 선택해 둔다.
  const selectedLawType = pickedLawType ?? lawMatches[0]?.type
  // 탭을 바꾸는 동안 워터마크가 사라지지 않게 이미 받은 증거의 열람자 이름을 쓴다.
  const viewerName = (comments.data ?? timeline.data ?? accounts.data)?.viewerName
  const current = { COMMENTS: comments, TIMELINE: timeline, ACCOUNTS: accounts }[tab]

  if (!isValidId || current.error?.data?.code === 'NOT_FOUND') {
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

  const renderPanel = () => {
    if (tab === 'COMMENTS' && comments.data) {
      return (
        <CommentEvidencePanel
          evidence={comments.data}
          page={page}
          isPlaceholderData={comments.isPlaceholderData}
          onPageChange={setPage}
          lawMatches={lawMatches}
          selectedLawType={selectedLawType}
          onSelectLaw={setPickedLawType}
        />
      )
    }
    if (tab === 'TIMELINE' && timeline.data) {
      return <TimelineEvidencePanel evidence={timeline.data} />
    }
    if (tab === 'ACCOUNTS' && accounts.data) {
      return (
        <AccountEvidencePanel
          evidence={accounts.data}
          page={page}
          isPlaceholderData={accounts.isPlaceholderData}
          onPageChange={setPage}
        />
      )
    }
    if (current.error) {
      return (
        <EvidenceErrorNotice
          isFetching={current.isFetching}
          onRetry={() => void current.refetch()}
        />
      )
    }
    return <EvidenceMessage>증거를 불러오는 중입니다.</EvidenceMessage>
  }

  return (
    <div className="flex flex-col gap-7">
      <EvidenceHeader
        candidateId={candidateId}
        productName={current.data?.productName ?? candidate.data?.productName}
        listPath={listPath}
      />
      <ProtectedEvidence viewerLabel={viewerName ? `${viewerName} 조사관` : ''}>
        <div className="flex flex-col gap-10 xl:flex-row xl:items-start">
          <div className="min-w-0 flex-1">
            <EvidenceTabs value={tab} onChange={setTab}>
              {/* 다음 페이지를 불러오는 동안 이전 페이지를 흐리게 두고 누를 수 없게 한다. */}
              <div
                inert={current.isPlaceholderData}
                aria-busy={current.isPlaceholderData}
                className={cn(current.isPlaceholderData && 'opacity-50')}
              >
                {renderPanel()}
              </div>
            </EvidenceTabs>
          </div>
          <div className="shrink-0 xl:w-102">
            <RelatedLawPanel
              laws={laws.data}
              isError={laws.isError}
              isFetching={laws.isFetching}
              selectedType={selectedLawType}
              onRetry={() => void laws.refetch()}
            />
          </div>
        </div>
      </ProtectedEvidence>
    </div>
  )
}
