import type { ReviewStatus } from '@/features/review/types/review'

export const REVIEW_STATUS_LABEL: Record<ReviewStatus, string> = {
  PENDING: '검토 대기',
  FORWARDED: '전달',
  EXCLUDED: '제외',
}

export const REVIEW_STATUS_TEXT_CLASS: Record<ReviewStatus, string> = {
  PENDING: 'text-brand',
  FORWARDED: 'text-ink-700',
  EXCLUDED: 'text-ink-500',
}
