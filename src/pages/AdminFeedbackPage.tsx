import { useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import { EmptyState } from '@/components/feedback/EmptyState'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { buttonClass } from '@/components/ui/buttonClass'
import { Pagination } from '@/components/ui/Pagination'
import { ROUTES } from '@/constants/routes'
import { FeedbackTable } from '@/features/review/components/FeedbackTable'
import { useFeedbackList } from '@/features/review/hooks/useFeedbackList'
import { useClampPage } from '@/hooks/useClampPage'

function parsePositiveInt(value: string | null) {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

export function AdminFeedbackPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = parsePositiveInt(searchParams.get('page')) ?? 1
  const candidateId = parsePositiveInt(searchParams.get('candidateId'))
  const { data, isError, refetch } = useFeedbackList({ page, candidateId })

  const handlePageChange = useCallback(
    (next: number, options?: { replace: boolean }) => {
      setSearchParams((current) => {
        const params = new URLSearchParams(current)
        params.set('page', String(next))
        return params
      }, options)
    },
    [setSearchParams],
  )
  const isClamping = useClampPage(page, data.totalPages, handlePageChange)

  const candidate = candidateId === null ? undefined : data.content[0]

  return (
    <>
      <PageHeader
        title="피드백"
        description={candidate ? `${candidate.productName} #${candidate.clusterNo}` : undefined}
        actions={
          candidateId === null ? undefined : (
            <Link
              to={ROUTES.adminFeedback}
              className={buttonClass({
                variant: 'secondary',
                className: 'h-[41px] w-32.5 border-line text-ink-900',
              })}
            >
              모든 후보 보기
            </Link>
          )
        }
      />
      <div className="flex flex-col gap-5">
        {isError ? (
          <EmptyState
            isAlert
            title="피드백을 불러오지 못했습니다"
            description="일시적인 오류입니다. 다시 시도해 주세요."
            action={
              <Button
                variant="secondary"
                className="w-35 rounded-lg text-[15px] text-ink-900"
                onClick={refetch}
              >
                다시 시도
              </Button>
            }
          />
        ) : isClamping ? null : data.content.length === 0 ? (
          <EmptyState
            title="받은 피드백이 없습니다"
            description="조사관이 후보 상세에서 의견을 보내면 여기에 표시됩니다."
          />
        ) : (
          <>
            <FeedbackTable feedbacks={data.content} />
            <Pagination page={page} totalPages={data.totalPages} onChange={handlePageChange} />
          </>
        )}
      </div>
    </>
  )
}
