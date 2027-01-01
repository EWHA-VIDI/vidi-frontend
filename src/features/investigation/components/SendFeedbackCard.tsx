import { zodResolver } from '@hookform/resolvers/zod'
import { useId } from 'react'
import { useForm } from 'react-hook-form'

import type { ErrorType } from '@/api/mutator'
import { Form } from '@/components/form/Form'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useSendFeedback } from '@/features/investigation/hooks/useSendFeedback'
import {
  type FeedbackFormValues,
  feedbackSchema,
} from '@/features/investigation/schemas/feedbackSchema'
import type { ApiError } from '@/types/api'

type SendFeedbackCardProps = {
  candidateId: number
}

function getFailureMessage({ data }: ErrorType<ApiError>) {
  const reason = data?.errors[0]?.reason
  if (reason) return reason
  return data && data.code !== 'INTERNAL_ERROR'
    ? `${data.message} 작성한 내용은 그대로 남아 있습니다.`
    : '의견을 보내지 못했습니다. 작성한 내용은 그대로 남아 있습니다.'
}

/** 조사 결과와 따로 관리자에게 보내는 의견. 관리자 피드백 화면(A5)에 표시된다. */
export function SendFeedbackCard({ candidateId }: SendFeedbackCardProps) {
  const id = useId()
  const form = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { message: '' },
  })
  const { mutate, isPending, isSuccess, error } = useSendFeedback(candidateId)
  const { errors, isDirty } = form.formState
  const errorMessage = errors.message?.message ?? (error ? getFailureMessage(error) : undefined)
  const isSent = isSuccess && !isDirty

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="flex w-full max-w-150 flex-col gap-2 rounded-card border border-line bg-surface px-5.5 py-4.5"
    >
      <h2 id={`${id}-title`} className="text-body font-semibold text-ink-900">
        관리자에게 의견 보내기
      </h2>
      <Form
        form={form}
        onSubmit={(values) => mutate(values, { onSuccess: () => form.reset() })}
        className="flex items-center gap-2"
      >
        <Input
          placeholder="예: 같은 계정으로 묶인 근거 찾기 어려움"
          readOnly={isPending}
          aria-labelledby={`${id}-title`}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errorMessage ? `${id}-error` : undefined}
          className="min-w-0 flex-1 px-3.5"
          {...form.register('message')}
        />
        <Button type="submit" variant="secondary" disabled={isPending}>
          {error ? '다시 보내기' : '의견 보내기'}
        </Button>
      </Form>
      {errorMessage ? (
        <p id={`${id}-error`} role="alert" className="text-caption text-danger">
          {errorMessage}
        </p>
      ) : isSent ? (
        <p role="status" className="text-caption text-ink-500">
          의견을 보냈습니다.
        </p>
      ) : null}
    </section>
  )
}
