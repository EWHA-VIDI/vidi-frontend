export type EvidenceTableTab = 'COMMENTS' | 'ACCOUNTS'

export const EVIDENCE_TABLE_TABS: readonly { value: EvidenceTableTab; label: string }[] = [
  { value: 'COMMENTS', label: '댓글' },
  { value: 'ACCOUNTS', label: '계정' },
]

export const EVIDENCE_TABLE_PAGE_SIZE = 20
