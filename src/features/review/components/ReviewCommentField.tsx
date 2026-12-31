import { useFormField } from '@/components/form/useFormField'
import { getFieldErrorId } from '@/components/ui/fieldIds'
import { Textarea } from '@/components/ui/Textarea'
import type { ReviewCommentFormValues } from '@/features/review/schemas/reviewCommentSchema'

type ReviewCommentFieldProps = {
  disabled: boolean
}

/** 1차 검토 의견 입력칸. 피그마의 라벨 색과 간격이 공통 FormTextarea와 달라 따로 둔다. */
export function ReviewCommentField({ disabled }: ReviewCommentFieldProps) {
  const { id, error, controlProps } = useFormField<ReviewCommentFormValues>({
    name: 'comment',
    required: true,
    disabled,
  })

  return (
    <div className="flex flex-col gap-3">
      <label htmlFor={id} className="text-body leading-[19px] font-medium text-ink-500">
        검토 의견 (필수)
      </label>
      <Textarea
        {...controlProps}
        placeholder="전달 정보 또는 제외 사유 입력 (관리자 메모로 표시)"
        className="h-30 border-line px-3.5 py-3 leading-[19px]"
      />
      {error ? (
        <p id={getFieldErrorId(id)} className="text-[13px] leading-5 text-danger">
          {error}
        </p>
      ) : null}
    </div>
  )
}
