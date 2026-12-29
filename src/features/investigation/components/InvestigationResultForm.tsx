import { zodResolver } from '@hookform/resolvers/zod'
import { useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'

import type { ErrorType } from '@/api/mutator'
import { Form } from '@/components/form/Form'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Textarea } from '@/components/ui/Textarea'
import {
  INVESTIGATION_RESULT_LABEL,
  INVESTIGATION_RESULTS,
} from '@/features/investigation/constants/investigationResult'
import { useLeaveGuard } from '@/features/investigation/hooks/useLeaveGuard'
import { useSaveInvestigation } from '@/features/investigation/hooks/useSaveInvestigation'
import {
  type InvestigationResultFormValues,
  investigationResultSchema,
} from '@/features/investigation/schemas/investigationResultSchema'
import type { MyInvestigation } from '@/features/investigation/types/investigation'
import { useInvestigationDraftStore } from '@/stores/investigationDraftStore'
import type { ApiError, ApiFieldError } from '@/types/api'

type InvestigationResultFormProps = {
  titleId: string
  candidateId: number
  /** 수정 중인 결과. 처음 입력하면 null */
  saved: MyInvestigation | null
  /** 저장했거나 수정을 취소했을 때 */
  onClose: () => void
}

function isFormFieldError(
  error: ApiFieldError,
): error is ApiFieldError & { field: keyof InvestigationResultFormValues } {
  return error.field === 'result' || error.field === 'reason'
}

function getFailureDescription({ data }: ErrorType<ApiError>) {
  // 다시 눌러도 풀리지 않을 수 있는 업무 에러(403, 404 등)는 서버가 보낸 이유를 함께 알린다.
  return data && data.code !== 'INTERNAL_ERROR'
    ? `${data.message} 입력한 내용은 그대로 남아 있습니다.`
    : '입력한 내용은 그대로 남아 있습니다. 계속 작성하거나 다시 저장해 주세요.'
}

export function InvestigationResultForm({
  titleId,
  candidateId,
  saved,
  onClose,
}: InvestigationResultFormProps) {
  const id = useId()
  const [draft] = useState(() => useInvestigationDraftStore.getState().drafts[candidateId])
  const initial = draft ?? saved
  const form = useForm<InvestigationResultFormValues>({
    resolver: zodResolver(investigationResultSchema),
    defaultValues: { result: initial?.result ?? undefined, reason: initial?.reason ?? '' },
  })
  const { mutate, isPending } = useSaveInvestigation(candidateId)
  const [failure, setFailure] = useState<ErrorType<ApiError> | null>(null)
  const [isCancelling, setIsCancelling] = useState(false)

  // 불러온 작성 내용도 아직 저장 전이므로 폼의 처음 값이 아니라 저장된 결과와 비교한다.
  const [result, reason] = useWatch({ control: form.control, name: ['result', 'reason'] })
  const isDirty =
    (result ?? null) !== (saved?.result ?? null) || reason.trim() !== (saved?.reason ?? '')
  const blocker = useLeaveGuard(isDirty)

  const { errors } = form.formState
  // 둘 다 비었을 때 같은 안내를 두 번 보여 주지 않는다.
  const messages = [...new Set([errors.result?.message, errors.reason?.message])].filter(
    (message) => message !== undefined,
  )
  const errorId = messages.length > 0 ? `${id}-error` : undefined

  function save(values: InvestigationResultFormValues) {
    mutate(values, {
      onSuccess: onClose,
      onError: (error) => {
        const fieldErrors = (error.data?.errors ?? []).filter(isFormFieldError)
        fieldErrors.forEach(({ field, reason: message }) => form.setError(field, { message }))
        setFailure(fieldErrors.length > 0 ? null : error)
      },
    })
  }

  function handleCancel() {
    if (isDirty) setIsCancelling(true)
    else discard()
  }

  function discard() {
    useInvestigationDraftStore.getState().removeDraft(candidateId)
    onClose()
  }

  function stay() {
    setIsCancelling(false)
    blocker.reset?.()
  }

  function leave() {
    if (blocker.state !== 'blocked') {
      discard()
      return
    }
    // 저장에 실패한 적이 있으면 그 뒤에 고친 내용까지 남겨서 돌아왔을 때 불러온다.
    const { drafts, setDraft } = useInvestigationDraftStore.getState()
    if (drafts[candidateId]) setDraft(candidateId, form.getValues())
    blocker.proceed()
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h2 id={titleId} className="text-body font-semibold text-ink-900">
          조사 결과
        </h2>
        {saved ? (
          <button
            type="button"
            disabled={isPending}
            className="text-body font-medium text-ink-500 hover:underline focus-visible:outline-2 focus-visible:outline-primary-600"
            onClick={handleCancel}
          >
            취소
          </button>
        ) : null}
      </div>
      <Form form={form} onSubmit={save}>
        {/* 저장하는 동안 바꾼 내용이 저장된 결과로 덮이지 않게 입력을 잠근다. */}
        <fieldset disabled={isPending} className="flex flex-col gap-3">
          <fieldset aria-describedby={errorId}>
            <legend className="mb-3 text-body font-medium text-ink-500">판단 결과</legend>
            <div className="flex gap-2">
              {INVESTIGATION_RESULTS.map((value) => (
                <label
                  key={value}
                  className="flex h-11.5 flex-1 cursor-pointer items-center justify-center rounded-control border border-line bg-surface text-body font-medium text-ink-700 hover:bg-subtle has-checked:border-[1.5px] has-checked:border-brand has-checked:text-brand has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-600 has-disabled:cursor-default"
                >
                  <input
                    type="radio"
                    value={value}
                    className="sr-only"
                    {...form.register('result')}
                  />
                  {INVESTIGATION_RESULT_LABEL[value]}
                </label>
              ))}
            </div>
          </fieldset>
          <label htmlFor={`${id}-reason`} className="text-body font-medium text-ink-500">
            판단 근거
          </label>
          <Textarea
            id={`${id}-reason`}
            placeholder="판단 근거 입력 (예: 두 영상에 같은 문장 반복)"
            aria-invalid={errors.reason ? true : undefined}
            aria-describedby={errorId}
            className="h-21 px-3.5 py-3"
            {...form.register('reason')}
          />
          <Button type="submit" variant="brand" size="lg" className="h-11 w-full">
            {isPending ? '저장하는 중' : '조사 결과 저장'}
          </Button>
        </fieldset>
      </Form>
      {messages.length > 0 ? (
        <div id={errorId} role="alert" className="flex flex-col gap-1 text-caption text-danger">
          {messages.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      ) : draft ? (
        <p role="status" className="text-caption text-ink-500">
          저장하지 못한 작성 내용을 그대로 불러왔습니다. 새로고침하거나 로그아웃하면 복구되지
          않습니다.
        </p>
      ) : null}

      <Dialog
        open={failure !== null}
        title="조사 결과를 저장하지 못했습니다"
        description={failure ? getFailureDescription(failure) : undefined}
        onClose={() => {
          if (!isPending) setFailure(null)
        }}
        actions={
          <>
            <Button variant="secondary" disabled={isPending} onClick={() => setFailure(null)}>
              계속 작성하기
            </Button>
            <Button
              variant="brand"
              disabled={isPending}
              onClick={() => void form.handleSubmit(save)()}
            >
              다시 저장
            </Button>
          </>
        }
      />
      <Dialog
        open={isCancelling || blocker.state === 'blocked'}
        title="작성 중인 조사 결과"
        description="나가면 입력한 판단 근거는 저장되지 않습니다."
        onClose={stay}
        actions={
          <>
            <Button variant="secondary" onClick={leave}>
              나가기
            </Button>
            <Button variant="brand" onClick={stay}>
              계속 작성하기
            </Button>
          </>
        }
      />
    </>
  )
}
