import { formatKoreanDate } from '@/lib/date'

type ReviewMemoCardProps = {
  comment: string
  reviewerName: string
  reviewedAt: string
}

/** 처리한 후보의 검토 의견. 처리 뒤에는 고칠 수 없어서 읽기 전용으로만 보여 준다. */
export function ReviewMemoCard({ comment, reviewerName, reviewedAt }: ReviewMemoCardProps) {
  return (
    <section className="flex flex-col gap-3 rounded-card border border-line bg-surface px-5.5 pt-5 pb-5.5">
      <h2 className="text-body leading-[19px] font-semibold text-ink-900">관리자 메모</h2>
      <p className="text-body leading-[19px] whitespace-pre-wrap text-ink-900">{comment}</p>
      <dl className="flex gap-6 text-body leading-[19px]">
        <div className="flex gap-1.5">
          <dt className="text-ink-500">관리자</dt>
          <dd className="font-semibold text-ink-900">{reviewerName}</dd>
        </div>
        <div className="flex gap-1.5">
          <dt className="text-ink-500">검토일</dt>
          <dd className="font-medium text-ink-900">{formatKoreanDate(reviewedAt)}</dd>
        </div>
      </dl>
    </section>
  )
}
