import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/constants/routes'
import {
  applicationKey,
  type Decision,
  reviewApplication,
  statusLabels,
  useApplication,
} from '@/features/applications/api/applications'
import { DocumentPreview } from '@/features/applications/components/DocumentPreview'
import { formatKoreanDateTime } from '@/lib/date'

function Review({ id }: { id: number }) {
  const query = useApplication(id)
  const [checked, setChecked] = useState(false)
  const [reason, setReason] = useState('')
  const navigate = useNavigate()
  const cache = useQueryClient()
  const action = useMutation({
    mutationFn: (decision: Decision) => reviewApplication(id, decision, reason),
    onSuccess: async () => {
      await cache.invalidateQueries({ queryKey: applicationKey })
      await navigate(ROUTES.adminApplications, { replace: true })
    },
  })
  const data = query.data
  return (
    <>
      <PageHeader title="가입 심사" />
      <Link to={ROUTES.adminApplications}>목록으로</Link>
      {!data ? (
        <p>{query.isError ? '신청 정보를 불러오지 못했습니다.' : '불러오는 중입니다.'}</p>
      ) : (
        <>
          <h2 className="mb-2 mt-6 text-xl font-semibold">{data.name}</h2>
          <p className="mb-5">
            소속 {data.organization} 신청일 {formatKoreanDateTime(data.appliedAt).split(' ')[0]}{' '}
            이메일 {data.email}
          </p>
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,600fr)_minmax(0,448fr)]">
            <DocumentPreview id={id} />
            <section className="space-y-5 rounded-lg border border-line p-5">
              <h2 className="font-semibold">심사</h2>
              {data.status === 'PENDING' ? (
                <>
                  <label className="block">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => setChecked(e.target.checked)}
                    />{' '}
                    서류의 이름이 신청자 이름({data.name})과 일치합니다
                  </label>
                  <label className="block">
                    반려 사유 (반려 시 필수)
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="mt-2 w-full rounded border border-line p-3"
                      placeholder="신청자에게 보낼 반려 사유 입력"
                    />
                  </label>
                  <div className="grid grid-cols-[1fr_2fr] gap-2">
                    <Button
                      variant="secondary"
                      disabled={!reason.trim() || action.isPending}
                      onClick={() => action.mutate('REJECTED')}
                    >
                      반려
                    </Button>
                    <Button
                      disabled={!checked || action.isPending}
                      onClick={() => action.mutate('APPROVED')}
                    >
                      승인
                    </Button>
                  </div>
                  {action.error && <p role="alert">{action.error.message}</p>}
                </>
              ) : (
                <p>
                  {statusLabels[data.status]} {data.rejectReason}
                </p>
              )}
            </section>
          </div>
        </>
      )}
    </>
  )
}

export function ApplicationDetailPage() {
  const id = Number(useParams().id)
  return Number.isSafeInteger(id) && id > 0 ? (
    <Review key={id} id={id} />
  ) : (
    <p role="alert">잘못된 신청 번호입니다.</p>
  )
}
