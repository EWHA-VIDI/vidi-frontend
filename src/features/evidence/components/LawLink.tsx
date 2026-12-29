import { ArrowUpRight } from 'lucide-react'

import type { Law } from '@/features/evidence/types/relatedLaw'

type LawLinkProps = {
  law: Law
  label: string
}

/** 국가법령정보센터 원문을 새 탭으로 연다. */
export function LawLink({ law, label }: LawLinkProps) {
  return (
    <a
      href={law.url}
      target="_blank"
      rel="noreferrer"
      aria-label={`${law.name} ${law.article} ${label} (새 탭)`}
      className="inline-flex shrink-0 items-center gap-0.5 text-[0.8125rem] leading-normal font-medium text-brand hover:underline focus-visible:outline-2 focus-visible:outline-primary-600"
    >
      {label}
      <ArrowUpRight aria-hidden className="size-3.5" />
    </a>
  )
}
