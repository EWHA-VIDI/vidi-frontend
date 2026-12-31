import { cn } from '@/lib/cn'

const VARIANT_CLASS = {
  primary: 'bg-primary-500 text-on-primary hover:bg-primary-600',
  brand: 'bg-brand text-on-primary hover:opacity-90',
  secondary: 'border border-line-strong bg-surface text-ink-700 hover:bg-subtle',
  ink: 'bg-ink-900 text-on-primary hover:bg-ink-700',
  danger: 'border border-line-strong bg-surface text-danger hover:bg-danger-soft',
  dangerFilled: 'bg-danger text-on-primary hover:opacity-90',
} as const

const SIZE_CLASS = {
  md: 'h-10 px-4 text-body',
  sm: 'h-8 px-3 text-caption',
  lg: 'h-[45px] px-4 text-body font-semibold',
  dialog: 'rounded-lg py-[11px] text-[15px] leading-[23px]',
} as const

export type ButtonVariant = keyof typeof VARIANT_CLASS
export type ButtonSize = keyof typeof SIZE_CLASS

/** Button과 버튼처럼 보이는 Link가 같은 모양을 쓰도록 클래스를 만든다. */
export function buttonClass({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
}) {
  return cn(
    'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-control font-medium whitespace-nowrap transition-colors',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600',
    'disabled:pointer-events-none disabled:opacity-50',
    VARIANT_CLASS[variant],
    SIZE_CLASS[size],
    className,
  )
}
