import { EvidenceMessage } from '@/features/evidence/components/EvidenceMessage'
import { EvidencePagination } from '@/features/evidence/components/EvidencePagination'
import { NEW_ACCOUNT_DAYS } from '@/features/evidence/constants/evidence'
import { formatAccountAge } from '@/features/evidence/lib/evidenceFormat'
import type { AccountEvidence } from '@/features/evidence/types/evidence'
import { cn } from '@/lib/cn'

type AccountEvidencePanelProps = {
  evidence: AccountEvidence
  page: number
  isPlaceholderData: boolean
  onPageChange: (page: number) => void
}

export function AccountEvidencePanel({
  evidence,
  page,
  isPlaceholderData,
  onPageChange,
}: AccountEvidencePanelProps) {
  return (
    <div className="flex flex-col gap-4">
      {evidence.content.length === 0 ? (
        <EvidenceMessage>이 페이지에 계정이 없습니다.</EvidenceMessage>
      ) : (
        <ul className="flex flex-col gap-3.5 pt-2 text-body">
          {evidence.content.map((account) => {
            const isNew =
              account.accountAgeDays !== null && account.accountAgeDays < NEW_ACCOUNT_DAYS
            return (
              <li
                key={account.accountLabel}
                className="flex items-center justify-between gap-4 py-1.5 leading-[1.2]"
              >
                <p className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className={cn('size-2.5 rounded-full', isNew ? 'bg-brand' : 'bg-ink-400')}
                  />
                  <span className="font-medium text-ink-900">{account.accountLabel}</span>
                  <span className={isNew ? 'text-brand' : 'text-ink-500'}>
                    {formatAccountAge(account.accountAgeDays)}
                  </span>
                </p>
                <p className="flex shrink-0 gap-4 text-ink-700">
                  <span>댓글 {account.commentCount}</span>
                  <span>영상 {account.videoCount}</span>
                </p>
              </li>
            )
          })}
        </ul>
      )}
      {page > 1 || evidence.hasNext ? (
        <EvidencePagination
          page={page}
          hasNext={evidence.hasNext && !isPlaceholderData}
          onChange={onPageChange}
        />
      ) : null}
    </div>
  )
}
