import { zodResolver } from '@hookform/resolvers/zod'
import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'

import { Form } from '@/components/form/Form'
import { Button } from '@/components/ui/Button'
import { buttonClass } from '@/components/ui/buttonClass'
import { Dialog } from '@/components/ui/Dialog'
import { ROUTES } from '@/constants/routes'
import { ReviewCommentField } from '@/features/review/components/ReviewCommentField'
import {
  type ReviewCommentFormValues,
  reviewCommentSchema,
} from '@/features/review/schemas/reviewCommentSchema'
import type { ReviewDecision } from '@/features/review/types/review'
import { ApiRequestError, getApiError } from '@/lib/apiError'

type ReviewDecisionCardProps = {
  /** 확인창 제목에 쓰는 후보 이름. 예: 루미에 앰플 세럼 군집 #15 */
  candidateLabel: string
  onSubmit: (decision: ReviewDecision, comment: string) => Promise<void>
}

const CONFIRM_COPY: Record<
  ReviewDecision,
  { title: (label: string) => string; description: string; action: string }
> = {
  FORWARD: {
    title: (label) => `${label} 후보를 조사관에게 전달하시겠습니까?`,
    description:
      '전달하면 모든 조사관의 조사 후보에 표시되고 검토 의견이 관리자 메모로 보입니다. 전달한 뒤에는 되돌릴 수 없습니다.',
    action: '전달',
  },
  EXCLUDE: {
    title: (label) => `${label} 후보를 제외하시겠습니까?`,
    description: '제외하면 조사관에게 공개되지 않습니다. 제외한 뒤에는 되돌릴 수 없습니다.',
    action: '제외',
  },
}

const UNKNOWN_FAILURE_MESSAGE = '요청을 처리하지 못했습니다.'

export function ReviewDecisionCard({ candidateLabel, onSubmit }: ReviewDecisionCardProps) {
  const form = useForm<ReviewCommentFormValues>({
    resolver: zodResolver(reviewCommentSchema),
    defaultValues: { comment: '' },
  })
  // 확인창을 열 때 검증한 의견을 함께 고정해, 확정 직전에 입력이 바뀌어도 검증한 값만 보낸다.
  const [pending, setPending] = useState<{ decision: ReviewDecision; comment: string } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [failureMessage, setFailureMessage] = useState<string | null>(null)
  const [hasConflict, setHasConflict] = useState(false)
  const [isLocked, setIsLocked] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const pendingDecision = pending?.decision ?? null

  function openConfirm(decision: ReviewDecision) {
    return form.handleSubmit(({ comment }) => {
      setFailureMessage(null)
      setPending({ decision, comment: comment.trim() })
    })
  }

  async function handleConfirm() {
    if (!pending || isSubmitting) return
    setIsSubmitting(true)
    setFailureMessage(null)
    try {
      await onSubmit(pending.decision, pending.comment)
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 409) {
        setPending(null)
        setHasConflict(true)
        setIsLocked(true)
        return
      }
      const fieldErrors = getApiError(error)?.errors ?? []
      const commentError = fieldErrors.find(({ field }) => field === 'comment')
      const otherReasons = fieldErrors
        .filter(({ field }) => field !== 'comment')
        .map(({ reason }) => reason)
      if (commentError) form.setError('comment', { message: commentError.reason })
      if (otherReasons.length > 0) {
        setFailureMessage(otherReasons.join(' '))
        return
      }
      if (commentError) {
        setPending(null)
        return
      }
      // TODO: apiClient에 5xx·네트워크 오류 전역 토스트가 연결되면 그 오류는 여기서 빼서 두 번 안내하지 않게 한다.
      setFailureMessage(error instanceof ApiRequestError ? error.message : UNKNOWN_FAILURE_MESSAGE)
    } finally {
      setIsSubmitting(false)
    }
  }

  const copy = pendingDecision ? CONFIRM_COPY[pendingDecision] : null

  return (
    <section className="flex flex-col gap-3 rounded-card border border-line bg-surface px-5.5 pt-5 pb-5.5">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-body leading-[19px] font-semibold text-ink-900 outline-none"
      >
        1차 검토
      </h2>
      <Form form={form} onSubmit={() => undefined} className="flex flex-col gap-3">
        <ReviewCommentField disabled={isLocked} />
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="lg"
            className="flex-1 border-line px-0 text-ink-900"
            disabled={isLocked}
            onClick={openConfirm('EXCLUDE')}
          >
            제외
          </Button>
          <Button
            variant="brand"
            size="lg"
            className="flex-2 px-0"
            disabled={isLocked}
            onClick={openConfirm('FORWARD')}
          >
            조사관에게 전달
          </Button>
        </div>
      </Form>

      <Dialog
        open={copy !== null}
        title={copy?.title(candidateLabel) ?? ''}
        description={copy?.description}
        error={failureMessage ?? undefined}
        onClose={() => {
          if (!isSubmitting) setPending(null)
        }}
        actions={
          <>
            <Button
              variant="secondary"
              size="dialog"
              className="text-ink-900"
              disabled={isSubmitting}
              onClick={() => setPending(null)}
            >
              취소
            </Button>
            <Button
              variant={pendingDecision === 'EXCLUDE' ? 'dangerFilled' : 'brand'}
              size="dialog"
              disabled={isSubmitting}
              onClick={() => void handleConfirm()}
            >
              {copy?.action}
            </Button>
          </>
        }
      />

      <Dialog
        open={hasConflict}
        title="이미 처리된 후보입니다"
        description="다른 관리자가 먼저 이 후보를 처리했습니다. 기존 결정을 유지하며, 입력한 의견과 이력은 저장되지 않았습니다."
        onClose={() => setHasConflict(false)}
        fallbackFocusRef={headingRef}
        actions={
          <>
            <Link
              to={ROUTES.adminCandidates}
              className={buttonClass({
                variant: 'secondary',
                size: 'dialog',
                className: 'text-ink-900',
              })}
            >
              탐지 후보로
            </Link>
            <Link
              to={ROUTES.adminReviews}
              className={buttonClass({ variant: 'brand', size: 'dialog' })}
            >
              검토 이력 보기
            </Link>
          </>
        }
      />
    </section>
  )
}
