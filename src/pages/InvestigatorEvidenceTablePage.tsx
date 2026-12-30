import { useNavigate, useParams } from 'react-router-dom'

import { EmptyState } from '@/components/feedback/EmptyState'
import { Button } from '@/components/ui/Button'
import { AccountEvidenceTable } from '@/features/evidence/components/AccountEvidenceTable'
import { CommentEvidenceTable } from '@/features/evidence/components/CommentEvidenceTable'
import { EvidenceTableHeader } from '@/features/evidence/components/EvidenceTableHeader'
import { EvidenceTablePanel } from '@/features/evidence/components/EvidenceTablePanel'
import { EvidenceTableTabs } from '@/features/evidence/components/EvidenceTableTabs'
import {
  EVIDENCE_TABLE_PAGE_SIZE,
  EVIDENCE_TABLE_TABS,
} from '@/features/evidence/constants/evidenceTable'
import { useAccountEvidence } from '@/features/evidence/hooks/useAccountEvidence'
import { useCommentEvidence } from '@/features/evidence/hooks/useCommentEvidence'
import { useCandidateListPath } from '@/features/investigation/hooks/useCandidateListPath'
import { useListSearchParams } from '@/hooks/useListSearchParams'

export function InvestigatorEvidenceTablePage() {
  const navigate = useNavigate()
  const listPath = useCandidateListPath()
  const candidateId = Number(useParams().candidateId)
  // 숫자가 아닌 주소는 서버에 묻지 않고 없는 후보로 안내한다.
  const isValidId = Number.isSafeInteger(candidateId) && candidateId > 0
  const { tab, page, setTab, setPage } = useListSearchParams({
    tabs: EVIDENCE_TABLE_TABS.map((option) => option.value),
    // 정렬은 서버가 고정한다.
    sorts: ['DEFAULT'],
  })

  // 연 탭만 요청한다. 요청하면 그 탭을 열람한 것으로 기록된다.
  const params = { page, size: EVIDENCE_TABLE_PAGE_SIZE }
  const comments = useCommentEvidence(candidateId, {
    ...params,
    enabled: isValidId && tab === 'COMMENTS',
  })
  const accounts = useAccountEvidence(candidateId, {
    ...params,
    enabled: isValidId && tab === 'ACCOUNTS',
  })
  const query = tab === 'COMMENTS' ? comments : accounts

  if (!isValidId) {
    return (
      <EmptyState
        isAlert
        title="조사 후보를 찾을 수 없습니다"
        description="주소의 군집 번호가 올바르지 않습니다."
        action={
          <Button variant="secondary" onClick={() => void navigate(listPath)}>
            조사 후보 목록으로
          </Button>
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-7">
      <EvidenceTableHeader
        candidateId={candidateId}
        productName={query.data?.productName}
        listPath={listPath}
      />
      <div className="flex flex-col gap-4">
        <EvidenceTableTabs value={tab} onChange={setTab} />
        <EvidenceTablePanel
          page={page}
          data={query.data}
          error={query.error}
          isFetching={query.isFetching}
          isPlaceholderData={query.isPlaceholderData}
          onPageChange={setPage}
          onRetry={() => void query.refetch()}
        >
          {tab === 'COMMENTS' ? (
            <CommentEvidenceTable comments={comments.data?.content ?? []} />
          ) : (
            <AccountEvidenceTable accounts={accounts.data?.content ?? []} />
          )}
        </EvidenceTablePanel>
      </div>
    </div>
  )
}
