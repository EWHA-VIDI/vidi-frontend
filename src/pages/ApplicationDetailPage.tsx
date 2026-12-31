import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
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
  const [ready, setReady] = useState(false)
  const [decision, setDecision] = useState<Decision | null>(null)
  const list = ROUTES.adminApplications + useLocation().search
  const query = useApplication(id)
  const [checked, setChecked] = useState(false)
  const [reason, setReason] = useState('')
  const navigate = useNavigate()
  const cache = useQueryClient()
  const action = useMutation({
    mutationFn: (decision: Decision) => reviewApplication(id, decision, reason),
    onError: async () => {
      setDecision(null)
      await cache.invalidateQueries({ queryKey: applicationKey })
    },
    onSuccess: async () => {
      await cache.invalidateQueries({ queryKey: applicationKey })
      await navigate(list, { replace: true })
    },
  })
  const data = query.data
  return (
    <>
      <Link to={list} className="rounded bg-zinc-100 px-3 py-2">
        ‹ 가입 심사
      </Link>
      {!data ? (
        <p>{query.isError ? '신청 정보를 불러오지 못했습니다.' : '불러오는 중입니다.'}</p>
      ) : (
        <>
          <h2 className="mb-2 mt-6 text-[28px] font-semibold">{data.name}</h2>
          <p className="mb-5">
            소속 {data.organization} 신청일 {formatKoreanDateTime(data.appliedAt).split(' ')[0]}{' '}
            이메일 {data.email}
          </p>
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,600fr)_minmax(0,448fr)]">
            <DocumentPreview id={id} onReady={setReady} />
            <section className="space-y-5 rounded-lg border border-line p-5">
              <h2 className="font-semibold">심사</h2>
              {data.status === 'PENDING' ? (
                <>
                  <h3 className="font-semibold">직접 확인</h3>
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
                      disabled={!ready || !reason.trim() || action.isPending}
                      onClick={() => setDecision('REJECTED')}
                    >
                      반려
                    </Button>
                    <Button
                      disabled={!ready || !checked || action.isPending}
                      onClick={() => setDecision('APPROVED')}
                    >
                      승인
                    </Button>
                  </div>
                  {decision && (
                    <Dialog
                      open
                      title={`${data.name}님의 가입 신청을 ${statusLabels[decision]}하시겠습니까?`}
                      description={
                        decision === 'REJECTED'
                          ? reason
                          : '승인 후 조사관으로 로그인할 수 있습니다.'
                      }
                      onClose={() => {
                        if (!action.isPending) setDecision(null)
                      }}
                      actions={
                        <>
                          <Button
                            variant="secondary"
                            disabled={action.isPending}
                            onClick={() => setDecision(null)}
                          >
                            취소
                          </Button>
                          <Button
                            disabled={action.isPending || !ready}
                            onClick={() => action.mutate(decision)}
                          >
                            확인
                          </Button>
                        </>
                      }
                    />
                  )}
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
