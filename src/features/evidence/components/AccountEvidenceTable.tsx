import { EvidenceTable } from '@/features/evidence/components/EvidenceTable'
import { formatAge } from '@/features/evidence/lib/evidenceTableFormat'
import type { EvidenceAccount } from '@/features/evidence/types/evidence'

const COLUMNS = [
  { label: '계정' },
  { label: '가입 경과' },
  { label: '댓글 수' },
  { label: '영상 수' },
]

type AccountEvidenceTableProps = {
  accounts: readonly EvidenceAccount[]
}

export function AccountEvidenceTable({ accounts }: AccountEvidenceTableProps) {
  return (
    <EvidenceTable columns={COLUMNS}>
      {accounts.map((account) => (
        <tr key={account.accountLabel} className="h-19 border-t border-line">
          <td className="pl-5.5 font-medium">{account.accountLabel}</td>
          <td>{formatAge(account.accountAgeDays)}</td>
          <td>{account.commentCount}개</td>
          <td>{account.videoCount}개</td>
        </tr>
      ))}
    </EvidenceTable>
  )
}
