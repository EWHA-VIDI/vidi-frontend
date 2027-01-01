import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'

import { CONTROL_CLASS } from '@/components/ui/controlClass'
import { cn } from '@/lib/cn'

const SIZE_CLASS = {
  md: 'h-11 pr-10 pl-3',
  sm: 'h-[31px] w-auto rounded-lg border-line pr-7.5 pl-3 text-caption font-medium text-ink-700',
} as const

const ICON_SIZE_CLASS = {
  md: 'right-3 size-4',
  sm: 'right-[11px] size-3.5',
} as const

export type SelectOption = {
  value: string
  label: string
}

type SelectProps = Omit<ComponentProps<'select'>, 'size'> & {
  options: readonly SelectOption[]
  placeholder?: string
  size?: keyof typeof SIZE_CLASS
}

export function Select({ options, placeholder, size = 'md', className, ...props }: SelectProps) {
  return (
    <div className="relative">
      <select
        className={cn(CONTROL_CLASS, 'appearance-none', SIZE_CLASS[size], className)}
        {...props}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className={cn(
          'pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink-500',
          ICON_SIZE_CLASS[size],
        )}
      />
    </div>
  )
}
