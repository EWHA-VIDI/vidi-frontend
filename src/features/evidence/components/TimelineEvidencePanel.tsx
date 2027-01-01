import { EvidenceMessage } from '@/features/evidence/components/EvidenceMessage'
import { formatPercent } from '@/features/evidence/lib/evidenceFormat'
import { groupTimeBuckets } from '@/features/evidence/lib/groupTimeBuckets'
import type { TimelineEvidence } from '@/features/evidence/types/evidence'
import { cn } from '@/lib/cn'

type TimelineEvidencePanelProps = {
  evidence: TimelineEvidence
}

export function TimelineEvidencePanel({ evidence }: TimelineEvidencePanelProps) {
  const { buckets, earlyShare, earlyWindowHours } = evidence
  if (earlyShare === null) return <EvidenceMessage>표시할 댓글이 없습니다.</EvidenceMessage>

  const bars = groupTimeBuckets(buckets)
  const maxCount = Math.max(...bars.map((bar) => bar.commentCount))
  const totalCount = bars.reduce((sum, bar) => sum + bar.commentCount, 0)
  const earlyCount = buckets
    .filter((bucket) => bucket.fromHour < earlyWindowHours)
    .reduce((sum, bucket) => sum + bucket.commentCount, 0)

  return (
    <div className="flex flex-col gap-3.5 pt-2 pb-6">
      <p className="flex flex-wrap items-baseline gap-1.5">
        <strong className="text-[1.625rem] leading-[1.2] font-bold tracking-[-0.02em] text-brand">
          {formatPercent(earlyShare)}
        </strong>
        <span className="text-body font-medium text-ink-700">
          {totalCount}개 중 {earlyCount}개가 업로드 {earlyWindowHours}시간 안에
        </span>
      </p>
      <ol aria-label="업로드 후 시간대별 댓글 수" className="flex gap-4">
        {bars.map((bar) => (
          <li key={bar.label} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            <div aria-hidden className="flex h-82.5 w-full max-w-11.5 items-end">
              <div
                className={cn(
                  'w-full rounded-md',
                  bar.fromHour < earlyWindowHours ? 'bg-brand' : 'bg-line',
                )}
                style={{ height: `${(bar.commentCount / maxCount) * 100}%` }}
              />
            </div>
            <span className="text-body whitespace-nowrap text-ink-500">
              {bar.label}
              <span className="sr-only"> 댓글 {bar.commentCount}개</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
