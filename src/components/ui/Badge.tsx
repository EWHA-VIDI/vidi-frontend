import type { ComponentProps } from 'react'

import { cn } from '@/lib/cn'

const TONE_CLASS = {
  primary: 'bg-primary-50 text-primary-700',
  high: 'bg-risk-high-bg text-risk-high-strong',
  mid: 'bg-risk-mid-bg text-risk-mid-strong',
  low: 'bg-risk-low-bg text-risk-low-strong',
  neutral: 'bg-canvas text-ink-700',
} as const

type BadgeProps = ComponentProps<'span'> & {
  tone?: keyof typeof TONE_CLASS
}

export function Badge({ tone = 'neutral', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm px-2 py-0.5 text-caption font-medium whitespace-nowrap',
        TONE_CLASS[tone],
        className,
      )}
      {...props}
    />
  )
}
