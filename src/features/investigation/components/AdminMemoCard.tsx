import { formatKoreanDate } from '@/lib/date'

type AdminMemoCardProps = {
  memo: string
  forwardedBy: string
  forwardedAt: string
}

/** 관리자가 1차 검토(A3)에서 남긴 의견. 조사관은 읽기만 한다. */
export function AdminMemoCard({ memo, forwardedBy, forwardedAt }: AdminMemoCardProps) {
  return (
    <section
      aria-labelledby="admin-memo-title"
      className="flex flex-col gap-3 rounded-2xl border border-line bg-surface px-5.5 pt-5 pb-5.5"
    >
      <h2 id="admin-memo-title" className="text-body font-semibold text-ink-900">
        관리자 메모
      </h2>
      {memo ? (
        <p className="text-body wrap-anywhere whitespace-pre-wrap text-ink-900">{memo}</p>
      ) : (
        <p className="text-body text-ink-500">남긴 메모가 없습니다.</p>
      )}
      <dl className="flex flex-wrap gap-x-6 gap-y-1 text-body">
        <div className="flex gap-1.5">
          <dt className="text-ink-500">관리자</dt>
          <dd className="font-semibold text-ink-900">{forwardedBy}</dd>
        </div>
        <div className="flex gap-1.5">
          <dt className="text-ink-500">전달일</dt>
          <dd className="font-medium text-ink-900">{formatKoreanDate(forwardedAt)}</dd>
        </div>
      </dl>
    </section>
  )
}
