import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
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
import { reviewSchema, type ReviewValues } from '@/features/applications/schemas/reviewSchema'
import { getApiError } from '@/lib/apiError'
import { formatKoreanDateTime } from '@/lib/date'

function Review({ id }: { id: number }) {
  const [ready, setReady] = useState(false)
  const [decision, setDecision] = useState<Decision | null>(null)
  const list = ROUTES.adminApplications + useLocation().search
  const query = useApplication(id)
  const form = useForm<ReviewValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { checked: false, reason: '', decision: 'APPROVED' },
  })
  const checked = useWatch({ control: form.control, name: 'checked' })
  const reason = useWatch({ control: form.control, name: 'reason' })
  const navigate = useNavigate()
  const cache = useQueryClient()
  const action = useMutation({
    networkMode: 'always',
    mutationFn: (input: ReviewValues) => reviewApplication(id, input.decision, input.reason),
    onError: (error) => {
      for (const item of getApiError(error)?.errors ?? []) {
        if (item.field === 'rejectReason') form.setError('reason', { message: item.reason })
      }
      void cache.invalidateQueries({ queryKey: applicationKey })
    },
    onSuccess: async () => {
      await cache.invalidateQueries({ queryKey: applicationKey })
      await navigate(list, { replace: true })
    },
  })
  const data = query.data
  function confirm(value: Decision) {
    action.reset()
    form.clearErrors()
    form.setValue('decision', value)
    void form.handleSubmit(() => setDecision(value))()
  }
  return (
    <>
      <Link to={list} className="rounded bg-zinc-100 px-3 py-2">
        ‹ 가입 심사
      </Link>
      {query.isError ? (
        <p role="alert">
          {getApiError(query.error)?.message ?? '신청 정보를 불러오지 못했습니다.'}{' '}
          <button onClick={() => void query.refetch()}>다시 시도</button>
        </p>
      ) : !data ? (
        <p>불러오는 중입니다.</p>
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
                      {...form.register('checked')}
                      disabled={action.isPending}
                    />{' '}
                    서류의 이름이 신청자 이름({data.name})과 일치합니다
                  </label>
                  <label className="block">
                    반려 사유 (반려 시 필수)
                    <textarea
                      {...form.register('reason', {
                        onChange: () => {
                          form.clearErrors('reason')
                          action.reset()
                        },
                      })}
                      disabled={action.isPending}
                      aria-invalid={!!form.formState.errors.reason}
                      aria-describedby={form.formState.errors.reason ? 'reason-error' : undefined}
                      className="mt-2 w-full rounded border border-line p-3"
                      placeholder="신청자에게 보낼 반려 사유 입력"
                    />
                  </label>
                  {form.formState.errors.reason && (
                    <p id="reason-error" role="alert">
                      {form.formState.errors.reason.message}
                    </p>
                  )}
                  <div className="grid grid-cols-[1fr_2fr] gap-2">
                    <Button
                      variant="secondary"
                      disabled={!ready || !reason.trim() || action.isPending || query.isFetching}
                      onClick={() => confirm('REJECTED')}
                    >
                      반려
                    </Button>
                    <Button
                      disabled={!ready || !checked || action.isPending || query.isFetching}
                      onClick={() => confirm('APPROVED')}
                    >
                      승인
                    </Button>
                  </div>
                </>
              ) : (
                <p>
                  {statusLabels[data.status]} {data.rejectReason}
                </p>
              )}
              {action.error && !decision && (
                <p role="alert">{getApiError(action.error)?.message ?? action.error.message}</p>
              )}
            </section>
          </div>
          {decision && (
            <Dialog
              open
              title={`${data.name}님의 가입 신청을 ${statusLabels[decision]}하시겠습니까?`}
              description={
                decision === 'REJECTED' ? reason : '승인 후 조사관으로 로그인할 수 있습니다.'
              }
              error={
                action.error
                  ? (getApiError(action.error)?.message ?? action.error.message)
                  : undefined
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
                    disabled={
                      action.isPending ||
                      !ready ||
                      data.status !== 'PENDING' ||
                      query.isFetching ||
                      query.fetchStatus === 'paused'
                    }
                    onClick={() => void form.handleSubmit((values) => action.mutate(values))()}
                  >
                    확인
                  </Button>
                </>
              }
            />
          )}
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
