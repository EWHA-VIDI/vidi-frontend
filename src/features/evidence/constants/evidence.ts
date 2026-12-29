export const EVIDENCE_TABS = [
  { value: 'COMMENTS', label: '댓글' },
  { value: 'TIMELINE', label: '시간' },
  { value: 'ACCOUNTS', label: '계정' },
] as const

export type EvidenceTab = (typeof EVIDENCE_TABS)[number]['value']

export const COMMENT_EVIDENCE_PAGE_SIZE = 5
export const ACCOUNT_EVIDENCE_PAGE_SIZE = 10

/** 채널을 만든 지 이 일수가 안 된 계정을 강조한다. */
export const NEW_ACCOUNT_DAYS = 30
