import type { ComponentProps } from 'react'

import { cn } from '@/lib/cn'

const VARIANT_CLASS = {
  primary: 'bg-primary-500 text-on-primary hover:bg-primary-600',
  secondary: 'border border-line-strong bg-surface text-ink-700 hover:bg-subtle',
  ink: 'bg-ink-900 text-on-primary hover:bg-ink-700',
  danger: 'border border-line-strong bg-surface text-danger hover:bg-danger-soft',
} as const

const SIZE_CLASS = {
  md: 'h-10 px-4 text-body',
  sm: 'h-8 px-3 text-caption',
} as const

type ButtonProps = ComponentProps<'button'> & {
  variant?: keyof typeof VARIANT_CLASS
  size?: keyof typeof SIZE_CLASS
}

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-sm font-medium whitespace-nowrap transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600',
        'disabled:pointer-events-none disabled:opacity-50',
        VARIANT_CLASS[variant],
        SIZE_CLASS[size],
        className,
      )}
      {...props}
    />
  )
}
