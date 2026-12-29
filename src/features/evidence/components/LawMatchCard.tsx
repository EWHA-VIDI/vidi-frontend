import { LawLink } from '@/features/evidence/components/LawLink'
import type { LawMatch } from '@/features/evidence/types/relatedLaw'
import { cn } from '@/lib/cn'

type LawMatchCardProps = {
  match: LawMatch
  isSelected: boolean
}

export function LawMatchCard({ match, isSelected }: LawMatchCardProps) {
  const { type, count, law, expressions } = match

  return (
    <li
      aria-current={isSelected}
      className={cn(
        'flex flex-col gap-1 rounded-xl border bg-surface px-4 py-3.5 text-caption leading-normal',
        isSelected ? 'border-brand' : 'border-transparent',
      )}
    >
      <p className="flex gap-1.5">
        <span className="font-semibold text-ink-900">{type}</span>
        <span className="text-ink-500">{count}건</span>
      </p>
      <p className="text-[0.8125rem] leading-normal text-ink-500">
        {law.name} {law.article}
      </p>
      <p className="text-ink-700">{law.summary}</p>
      <ul aria-label="찾은 표현" className="flex flex-wrap gap-1.5 pt-1.5">
        {expressions.map((expression) => (
          <li
            key={expression.text}
            className="rounded-sm bg-canvas px-1.5 py-px text-[0.8125rem] leading-normal font-medium wrap-anywhere text-brand"
          >
            {expression.text}
          </li>
        ))}
      </ul>
      <div className="flex justify-end pt-1.5">
        <LawLink law={law} label="원문 보기" />
      </div>
    </li>
  )
}
