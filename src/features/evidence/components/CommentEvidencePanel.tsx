import { EvidenceCommentText } from '@/features/evidence/components/EvidenceCommentText'
import { EvidenceMessage } from '@/features/evidence/components/EvidenceMessage'
import { EvidencePagination } from '@/features/evidence/components/EvidencePagination'
import { formatAfterUpload, formatPercent } from '@/features/evidence/lib/evidenceFormat'
import type { CommentEvidence } from '@/features/evidence/types/evidence'

type CommentEvidencePanelProps = {
  evidence: CommentEvidence
  page: number
  isPlaceholderData: boolean
  onPageChange: (page: number) => void
}

export function CommentEvidencePanel({
  evidence,
  page,
  isPlaceholderData,
  onPageChange,
}: CommentEvidencePanelProps) {
  return (
    <div className="flex flex-col gap-4">
      {evidence.content.length === 0 ? (
        <EvidenceMessage>이 페이지에 댓글이 없습니다.</EvidenceMessage>
      ) : (
        <ul className="flex flex-col text-body">
          {evidence.content.map((comment) => (
            <li key={comment.commentId} className="flex flex-col gap-2.5 border-b border-line py-5">
              <div className="flex min-h-7 items-center justify-between gap-4">
                <p className="flex flex-wrap gap-2">
                  <span className="font-semibold text-ink-900">
                    {comment.accountLabel ?? '작성자 정보 없음'}
                  </span>
                  <span className="text-ink-500">
                    {formatAfterUpload(comment.minutesAfterUpload)}
                  </span>
                </p>
                {comment.similarity === null ? null : (
                  <p className="shrink-0 font-semibold text-ink-700">
                    유사도 {formatPercent(comment.similarity)}
                  </p>
                )}
              </div>
              <EvidenceCommentText
                text={comment.text}
                commonExpressions={comment.commonExpressions}
              />
            </li>
          ))}
        </ul>
      )}
      <EvidencePagination
        page={page}
        hasNext={evidence.hasNext && !isPlaceholderData}
        onChange={onPageChange}
      />
    </div>
  )
}
