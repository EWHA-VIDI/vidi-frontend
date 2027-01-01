import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

export type FilterTabOption<T extends string> = {
  value: T
  label: string
}

type FilterTabsProps<T extends string> = {
  label: string
  options: readonly FilterTabOption<T>[]
  value: T
  onChange: (value: T) => void
  /** 탭 줄 오른쪽 끝에 두는 정렬 선택 같은 요소 */
  trailing?: ReactNode
}

/** 목록을 상태별로 거르는 밑줄 탭. 화면 전환이 아니라 필터라서 tablist 대신 토글 버튼으로 만든다. */
export function FilterTabs<T extends string>({
  label,
  options,
  value,
  onChange,
  trailing,
}: FilterTabsProps<T>) {
  return (
    <div className="flex items-center gap-6 border-b border-line">
      <div role="group" aria-label={label} className="flex items-center gap-6">
        {options.map((option) => {
          const isSelected = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              className={cn(
                'border-b-2 border-transparent py-2.5 text-body leading-[19px] text-ink-500 hover:text-ink-900',
                'focus-visible:outline-2 focus-visible:outline-primary-600',
                isSelected && 'border-brand font-semibold text-brand hover:text-brand',
              )}
              onClick={() => {
                if (!isSelected) onChange(option.value)
              }}
            >
              {option.label}
            </button>
          )
        })}
      </div>
      {trailing ? <div className="ml-auto">{trailing}</div> : null}
    </div>
  )
}
