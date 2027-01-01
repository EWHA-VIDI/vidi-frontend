import { EvidenceTable } from '@/features/evidence/components/EvidenceTable'
import { formatElapsed, formatSimilarity } from '@/features/evidence/lib/evidenceTableFormat'
import type { EvidenceComment } from '@/features/evidence/types/evidence'

const COLUMNS = [
  { label: '계정', className: 'w-32.5' },
  { label: '댓글 원문' },
  { label: '업로드 후 작성', className: 'w-42' },
  { label: '유사도', className: 'w-23' },
]

type CommentEvidenceTableProps = {
  comments: readonly EvidenceComment[]
}

export function CommentEvidenceTable({ comments }: CommentEvidenceTableProps) {
  return (
    <EvidenceTable columns={COLUMNS}>
      {comments.map((comment) => (
        <tr key={comment.commentId} className="h-22.5 border-t border-line">
          <td className="pl-5.5 font-medium">{comment.accountLabel ?? '정보 없음'}</td>
          <td className="py-4 pr-8 wrap-anywhere whitespace-pre-line">{comment.text}</td>
          <td>{formatElapsed(comment.minutesAfterUpload)}</td>
          <td>{formatSimilarity(comment.similarity)}</td>
        </tr>
      ))}
    </EvidenceTable>
  )
}
